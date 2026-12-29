import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier.startsWith(".") &&
      !specifier.endsWith(".ts") &&
      !specifier.endsWith(".js") &&
      !specifier.endsWith(".mjs") &&
      context.parentURL?.endsWith(".ts")
    ) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

const { hashPassword, verifyPassword } = await import("../lib/auth-crypto.ts");
const {
  PASSWORD_RESET_COOLDOWN_MS,
  PASSWORD_RESET_TTL_MS,
  buildResetEmailPayload,
  emailsMatch,
  generateResetToken,
  hashResetToken,
  isTokenUsable,
  isValidEmail,
  isValidResetTokenFormat,
  isWithinCooldown,
  resolveResetBaseUrl,
  sendResendEmail,
  validateResetPasswordInput,
} = await import("../lib/password-reset.ts");

test("generates strong base64url tokens and hashes with SHA-256 hex", async () => {
  const tokenA = generateResetToken();
  const tokenB = generateResetToken();

  assert.equal(tokenA.length, 43);
  assert.notEqual(tokenA, tokenB);
  assert.equal(isValidResetTokenFormat(tokenA), true);
  assert.equal(isValidResetTokenFormat("short"), false);
  assert.equal(isValidResetTokenFormat("bad token with spaces " + "a".repeat(32)), false);

  const hashA1 = await hashResetToken(tokenA);
  const hashA2 = await hashResetToken(tokenA);
  const hashB = await hashResetToken(tokenB);

  assert.match(hashA1, /^[0-9a-f]{64}$/);
  assert.equal(hashA1, hashA2);
  assert.notEqual(hashA1, tokenA);
  assert.notEqual(hashA1, hashB);
});

test("enforces 15-minute TTL, 60-second cooldown, and timing-safe email matching", () => {
  assert.equal(PASSWORD_RESET_TTL_MS, 15 * 60 * 1000);
  assert.equal(PASSWORD_RESET_COOLDOWN_MS, 60 * 1000);

  const now = 1_700_000_000_000;
  assert.equal(isTokenUsable({ expiresAt: now + 1, usedAt: null }, now), true);
  assert.equal(isTokenUsable({ expiresAt: now, usedAt: null }, now), false);
  assert.equal(isTokenUsable({ expiresAt: now + 10_000, usedAt: now - 1 }, now), false);
  assert.equal(isTokenUsable(null, now), false);

  assert.equal(isWithinCooldown(now - 59_999, now), true);
  assert.equal(isWithinCooldown(now - 60_000, now), false);
  assert.equal(isWithinCooldown(null, now), false);

  assert.equal(isValidEmail("admin@example.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail("a@b"), false);

  assert.equal(emailsMatch("  Admin@Example.COM ", "admin@example.com"), true);
  assert.equal(emailsMatch("attacker@example.com", "admin@example.com"), false);
  assert.equal(emailsMatch("", ""), false);
});

test("resolves reset base URL safely without trusting spoofable host headers", () => {
  assert.equal(
    resolveResetBaseUrl("https://porto.example.com/", "http://evil.example/api"),
    "https://porto.example.com",
  );
  assert.equal(
    resolveResetBaseUrl("http://porto.example.com", "http://localhost:3040/api"),
    null,
  );
  assert.equal(
    resolveResetBaseUrl("http://localhost:3040", "http://localhost:3040/api"),
    "http://localhost:3040",
  );
  assert.equal(
    resolveResetBaseUrl("https://user:pass@porto.example.com", "http://localhost:3040/api"),
    null,
  );
  assert.equal(
    resolveResetBaseUrl("", "http://localhost:3040/api/admin/auth/forgot-password"),
    "http://localhost:3040",
  );
  assert.equal(
    resolveResetBaseUrl("", "http://127.0.0.1:3040/api/admin/auth/forgot-password"),
    "http://127.0.0.1:3040",
  );
  assert.equal(
    resolveResetBaseUrl("", "https://spoofed.evil.example/api/admin/auth/forgot-password"),
    null,
  );
});

test("validates reset-password inputs consistently with admin password rules", () => {
  const validToken = generateResetToken();

  const ok = validateResetPasswordInput({
    token: validToken,
    newPassword: "StrongPassword123!",
    confirmPassword: "StrongPassword123!",
  });
  assert.equal(ok.ok, true);

  assert.equal(
    validateResetPasswordInput({
      token: "invalid",
      newPassword: "StrongPassword123!",
      confirmPassword: "StrongPassword123!",
    }).ok,
    false,
  );
  assert.equal(
    validateResetPasswordInput({
      token: validToken,
      newPassword: "short",
      confirmPassword: "short",
    }).ok,
    false,
  );
  assert.equal(
    validateResetPasswordInput({
      token: validToken,
      newPassword: "a".repeat(129),
      confirmPassword: "a".repeat(129),
    }).ok,
    false,
  );
  assert.equal(
    validateResetPasswordInput({
      token: validToken,
      newPassword: "Password123!",
      confirmPassword: "DifferentPassword123!",
    }).ok,
    false,
  );
});

test("builds escaped Resend email payload and handles API responses without leaking secrets", async () => {
  const payload = buildResetEmailPayload({
    to: "admin@example.com",
    from: "Porto Admin <onboarding@resend.dev>",
    resetUrl: "https://porto.example.com/admin/reset-password?token=abc&x=<script>",
  });

  assert.deepEqual(payload.to, ["admin@example.com"]);
  assert.match(payload.subject, /15 Menit/);
  assert.match(payload.text, /15 menit/);
  assert.doesNotMatch(payload.html, /<script>/);
  assert.match(payload.html, /&lt;script&gt;/);

  let capturedUrl = "";
  let capturedAuth = "";
  const okResult = await sendResendEmail({
    apiKey: "re_test_secret_value",
    payload,
    fetchImpl: async (url, init) => {
      capturedUrl = String(url);
      capturedAuth = String(init?.headers?.authorization ?? "");
      return new Response(JSON.stringify({ id: "email_1" }), { status: 200 });
    },
  });
  assert.deepEqual(okResult, { ok: true });
  assert.equal(capturedUrl, "https://api.resend.com/emails");
  assert.equal(capturedAuth, "Bearer re_test_secret_value");

  const failResult = await sendResendEmail({
    apiKey: "re_test_secret_value",
    payload,
    fetchImpl: async () =>
      new Response(JSON.stringify({ message: "sensitive provider detail" }), { status: 403 }),
  });
  assert.deepEqual(failResult, { ok: false, status: 403 });
});

test("0006 migration enforces hashed storage, cooldown, TTL, and atomic single-use lifecycle on SQLite", async () => {
  const [adminSettingsSql, resetMigrationSql] = await Promise.all([
    readFile(new URL("../drizzle/0004_hard_carlie_cooper.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0006_admin_password_resets.sql", import.meta.url), "utf8"),
  ]);

  const db = new DatabaseSync(":memory:");
  try {
    const execMigration = (sqlText) => {
      for (const stmt of sqlText.split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean)) {
        db.exec(stmt);
      }
    };

    execMigration(adminSettingsSql);
    // Apply twice to verify idempotency.
    execMigration(resetMigrationSql);
    execMigration(resetMigrationSql);

    const cols = db
      .prepare("PRAGMA table_info(admin_password_resets)")
      .all()
      .map((row) => row.name);
    assert.deepEqual(cols, ["id", "token_hash", "expires_at", "used_at", "created_at"]);

    const now = 1_700_000_000_000;
    const rawToken = generateResetToken();
    const tokenHash = await hashResetToken(rawToken);

    db.prepare(
      "INSERT INTO admin_password_resets (token_hash, expires_at, used_at, created_at) VALUES (?, ?, NULL, ?)",
    ).run(tokenHash, now + PASSWORD_RESET_TTL_MS, now);

    // Raw token must never exist in DB.
    const stored = db.prepare("SELECT token_hash FROM admin_password_resets").get();
    assert.equal(stored.token_hash, tokenHash);
    assert.notEqual(stored.token_hash, rawToken);

    // Cooldown blocks repeat requests inside 60 seconds.
    const latest = db
      .prepare("SELECT created_at FROM admin_password_resets ORDER BY created_at DESC LIMIT 1")
      .get();
    assert.equal(isWithinCooldown(latest.created_at, now + 30_000), true);
    assert.equal(isWithinCooldown(latest.created_at, now + 61_000), false);

    // Atomic single-use consume succeeds once and rejects immediate reuse.
    const firstConsume = db
      .prepare(
        "UPDATE admin_password_resets SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at > ? RETURNING id",
      )
      .get(now + 10_000, tokenHash, now + 10_000);
    assert.ok(firstConsume);

    const secondConsume = db
      .prepare(
        "UPDATE admin_password_resets SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at > ? RETURNING id",
      )
      .get(now + 11_000, tokenHash, now + 11_000);
    assert.equal(secondConsume, undefined);

    // Password hash update works with existing PBKDF2 helpers.
    const newHash = await hashPassword("NewStrongPass!2026", 10_000);
    db.prepare(
      "INSERT INTO admin_settings (id, password_hash) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET password_hash = excluded.password_hash",
    ).run(newHash);
    const saved = db.prepare("SELECT password_hash FROM admin_settings WHERE id = 1").get();
    assert.equal(await verifyPassword("NewStrongPass!2026", saved.password_hash), true);
    assert.equal(await verifyPassword("OldPass!2026", saved.password_hash), false);

    // Expired token is rejected.
    const expiredToken = generateResetToken();
    const expiredHash = await hashResetToken(expiredToken);
    db.prepare(
      "INSERT INTO admin_password_resets (token_hash, expires_at, used_at, created_at) VALUES (?, ?, NULL, ?)",
    ).run(expiredHash, now + PASSWORD_RESET_TTL_MS, now);

    const expiredConsume = db
      .prepare(
        "UPDATE admin_password_resets SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at > ? RETURNING id",
      )
      .get(now + PASSWORD_RESET_TTL_MS + 1, expiredHash, now + PASSWORD_RESET_TTL_MS + 1);
    assert.equal(expiredConsume, undefined);
  } finally {
    db.close();
  }
});
