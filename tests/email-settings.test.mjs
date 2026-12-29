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

const { decryptSecret, encryptSecret, maskApiKey } = await import(
  "../lib/auth-crypto.ts"
);
const {
  buildTestEmailPayload,
  DEFAULT_RESEND_FROM_EMAIL,
  friendlyResendErrorMessage,
  isValidFromEmail,
  resolveEmailResetConfigFromSources,
  sendResendEmail,
  TEST_EMAIL_COOLDOWN_MS,
  toPublicEmailSettingsResponse,
  validateEmailSettingsInput,
} = await import("../lib/password-reset.ts");

const SECRET_A = "test-admin-session-secret-alpha-123456";
const SECRET_B = "test-admin-session-secret-bravo-987654";

test("encrypts and decrypts secrets with AES-256-GCM (v1 format) and rejects wrong secrets/tampering", async () => {
  const plaintext = "re_test_key_9f8e7d6c5b4a1234";
  const enc1 = await encryptSecret(plaintext, SECRET_A);
  const enc2 = await encryptSecret(plaintext, SECRET_A);

  assert.match(enc1, /^v1\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/);
  assert.notEqual(enc1, enc2, "random 12-byte IV should produce unique ciphertext");
  assert.equal(enc1.includes(plaintext), false);

  assert.equal(await decryptSecret(enc1, SECRET_A), plaintext);
  assert.equal(await decryptSecret(enc1, SECRET_B), null);
  assert.equal(await decryptSecret(`v2.${enc1.slice(3)}`, SECRET_A), null);
  assert.equal(await decryptSecret(`${enc1}x`, SECRET_A), null);
  assert.equal(await decryptSecret("not-a-ciphertext", SECRET_A), null);
  assert.equal(await decryptSecret(null, SECRET_A), null);

  // Refuses missing or short ADMIN_SESSION_SECRET (< 16 chars)
  await assert.rejects(() => encryptSecret(plaintext, "short"));
  await assert.rejects(() => encryptSecret(plaintext, ""));
  assert.equal(await decryptSecret(enc1, "short"), null);
});

test("masks API keys safely without exposing full key", () => {
  assert.equal(maskApiKey("re_1234567890abcdef"), "re_••••cdef");
  assert.equal(maskApiKey("sk_live_9876543210"), "••••3210");
  assert.equal(maskApiKey("short"), "••••");
  assert.equal(maskApiKey("  "), "");
  assert.equal(maskApiKey(null), "");
});

test("validates email settings PATCH inputs and blocks CRLF/header injection and invalid values", () => {
  const valid = validateEmailSettingsInput({
    enabled: true,
    resetEmail: "  Admin@Porto.example ",
    fromEmail: "Porto Admin <noreply@porto.example>",
    appUrl: "https://porto.example/some-ignored-path",
    apiKey: "re_valid_api_key_12345",
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.enabled, true);
    assert.equal(valid.data.resetEmail, "admin@porto.example");
    assert.equal(valid.data.fromEmail, "Porto Admin <noreply@porto.example>");
    assert.equal(valid.data.appUrl, "https://porto.example");
    assert.equal(valid.data.apiKey, "re_valid_api_key_12345");
    assert.equal(valid.data.clearApiKey, false);
  }

  // Empty apiKey preserves existing key
  const keepKey = validateEmailSettingsInput({
    resetEmail: "admin@porto.example",
    apiKey: "",
  });
  assert.equal(keepKey.ok, true);
  if (keepKey.ok) {
    assert.equal(keepKey.data.apiKey, undefined);
  }

  // Clear apiKey ignores apiKey field
  const clearKey = validateEmailSettingsInput({
    clearApiKey: true,
    apiKey: "bad key with spaces",
  });
  assert.equal(clearKey.ok, true);
  if (clearKey.ok) {
    assert.equal(clearKey.data.clearApiKey, true);
    assert.equal(clearKey.data.apiKey, undefined);
  }

  // Plain email and empty fromEmail are accepted
  assert.equal(isValidFromEmail(""), true);
  assert.equal(isValidFromEmail("noreply@porto.example"), true);
  assert.equal(isValidFromEmail("Porto <noreply@porto.example>\r\nBcc: evil@x.com"), false);
  assert.equal(isValidFromEmail("Bad <not-an-email>"), false);

  // Reject CRLF, whitespace in API key, invalid email, bad URL
  assert.equal(validateEmailSettingsInput({ resetEmail: "bad@email\r\n" }).ok, false);
  assert.equal(validateEmailSettingsInput({ resetEmail: "not-an-email" }).ok, false);
  assert.equal(validateEmailSettingsInput({ fromEmail: "Porto\nBcc: x@y.com" }).ok, false);
  assert.equal(validateEmailSettingsInput({ appUrl: "javascript:alert(1)" }).ok, false);
  assert.equal(validateEmailSettingsInput({ appUrl: "https://user:pass@porto.example" }).ok, false);
  assert.equal(validateEmailSettingsInput({ appUrl: "https://porto.example?foo=bar" }).ok, false);
  assert.equal(validateEmailSettingsInput({ apiKey: "re_has spaces_1234" }).ok, false);
  assert.equal(validateEmailSettingsInput({ apiKey: "re_newline\n12345" }).ok, false);
  assert.equal(validateEmailSettingsInput({ apiKey: "re_1" }).ok, false);
  assert.equal(validateEmailSettingsInput({ enabled: "true" }).ok, false);
});

test("resolves D1 config with per-field env fallback and strips secrets from public response", async () => {
  const d1Enc = await encryptSecret("re_d1_secret_key_9999", SECRET_A);
  const env = {
    resendApiKey: "re_env_secret_key_1111",
    adminResetEmail: "env-admin@example.com",
    resendFromEmail: "Env Sender <env@example.com>",
    appUrl: "https://env.example.com",
  };

  // Full env fallback when DB row is null
  const fromEnv = await resolveEmailResetConfigFromSources({
    authConfigured: true,
    sessionSecret: SECRET_A,
    dbRow: null,
    env,
  });
  assert.equal(fromEnv.configured, true);
  assert.equal(fromEnv.enabled, true);
  assert.equal(fromEnv.adminResetEmail, "env-admin@example.com");
  assert.equal(fromEnv.resendFromEmail, "Env Sender <env@example.com>");
  assert.equal(fromEnv.appUrl, "https://env.example.com");
  assert.equal(fromEnv.apiKeySource, "env");
  assert.equal(fromEnv.apiKeyHint, "re_••••1111");
  assert.equal(fromEnv.apiKeyDecryptFailed, false);

  // D1 overrides selected fields, env fills the rest
  const mixed = await resolveEmailResetConfigFromSources({
    authConfigured: true,
    sessionSecret: SECRET_A,
    dbRow: {
      resetEmail: "d1-admin@example.com",
      resendFromEmail: null,
      resendAppUrl: "https://d1.example.com",
      resendApiKeyEnc: d1Enc,
      resendApiKeyHint: "re_••••9999",
      emailResetEnabled: 1,
    },
    env,
  });
  assert.equal(mixed.configured, true);
  assert.equal(mixed.adminResetEmail, "d1-admin@example.com");
  assert.equal(mixed.resendFromEmail, "Env Sender <env@example.com>");
  assert.equal(mixed.appUrl, "https://d1.example.com");
  assert.equal(mixed.resendApiKey, "re_d1_secret_key_9999");
  assert.equal(mixed.apiKeySource, "d1");
  assert.equal(mixed.apiKeyHint, "re_••••9999");

  // Public projection never leaks full API key or ciphertext
  const publicJson = JSON.stringify(toPublicEmailSettingsResponse(mixed));
  assert.equal(publicJson.includes("re_d1_secret_key_9999"), false);
  assert.equal(publicJson.includes("re_env_secret_key_1111"), false);
  assert.equal(publicJson.includes(d1Enc), false);

  // Disabled in D1 marks configured=false even with valid credentials
  const disabled = await resolveEmailResetConfigFromSources({
    authConfigured: true,
    sessionSecret: SECRET_A,
    dbRow: {
      resetEmail: "d1-admin@example.com",
      resendFromEmail: null,
      resendAppUrl: null,
      resendApiKeyEnc: d1Enc,
      resendApiKeyHint: "re_••••9999",
      emailResetEnabled: 0,
    },
    env,
  });
  assert.equal(disabled.enabled, false);
  assert.equal(disabled.configured, false);

  // Rotated session secret sets apiKeyDecryptFailed and falls back to env
  const decryptFailWithEnv = await resolveEmailResetConfigFromSources({
    authConfigured: true,
    sessionSecret: SECRET_B,
    dbRow: {
      resetEmail: null,
      resendFromEmail: null,
      resendAppUrl: null,
      resendApiKeyEnc: d1Enc,
      resendApiKeyHint: "re_••••9999",
      emailResetEnabled: 1,
    },
    env,
  });
  assert.equal(decryptFailWithEnv.apiKeyDecryptFailed, true);
  assert.equal(decryptFailWithEnv.apiKeySource, "env");
  assert.equal(decryptFailWithEnv.resendApiKey, "re_env_secret_key_1111");

  // Default From fallback when neither D1 nor env specifies it
  const bare = await resolveEmailResetConfigFromSources({
    authConfigured: true,
    sessionSecret: SECRET_A,
    dbRow: null,
    env: { resendApiKey: "", adminResetEmail: "", resendFromEmail: "", appUrl: "" },
  });
  assert.equal(bare.configured, false);
  assert.equal(bare.apiKeySource, "none");
  assert.equal(bare.resendFromEmail, DEFAULT_RESEND_FROM_EMAIL);
});

test("0007 migration adds nullable email columns without breaking existing password_hash", async () => {
  const [adminSettingsSql, emailSettingsSql] = await Promise.all([
    readFile(new URL("../drizzle/0004_hard_carlie_cooper.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0007_admin_email_settings.sql", import.meta.url), "utf8"),
  ]);

  const db = new DatabaseSync(":memory:");
  try {
    const execMigration = (sqlText) => {
      for (const stmt of sqlText.split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean)) {
        db.exec(stmt);
      }
    };

    execMigration(adminSettingsSql);
    db.prepare("INSERT INTO admin_settings (id, password_hash) VALUES (1, ?)").run(
      "pbkdf2$100000$salt$hash",
    );
    execMigration(emailSettingsSql);

    const cols = db
      .prepare("PRAGMA table_info(admin_settings)")
      .all()
      .map((row) => row.name);
    for (const expected of [
      "reset_email",
      "resend_from_email",
      "resend_app_url",
      "resend_api_key_enc",
      "resend_api_key_hint",
      "email_reset_enabled",
    ]) {
      assert.ok(cols.includes(expected), `missing column ${expected}`);
    }

    const enc = await encryptSecret("re_sample_live_key_4321", SECRET_A);
    db.prepare(
      `UPDATE admin_settings
       SET reset_email = ?, resend_from_email = ?, resend_app_url = ?, resend_api_key_enc = ?, resend_api_key_hint = ?, email_reset_enabled = ?
       WHERE id = 1`,
    ).run(
      "owner@example.com",
      "Porto Admin <onboarding@resend.dev>",
      "https://porto.example.com",
      enc,
      maskApiKey("re_sample_live_key_4321"),
      1,
    );

    const row = db.prepare("SELECT * FROM admin_settings WHERE id = 1").get();
    assert.equal(row.password_hash, "pbkdf2$100000$salt$hash");
    assert.equal(row.resend_api_key_hint, "re_••••4321");
    assert.equal(row.resend_api_key_enc.includes("re_sample_live_key_4321"), false);
    assert.equal(await decryptSecret(row.resend_api_key_enc, SECRET_A), "re_sample_live_key_4321");
  } finally {
    db.close();
  }
});

test("builds test email payload, mocks Resend delivery, and maps errors safely", async () => {
  assert.ok(TEST_EMAIL_COOLDOWN_MS >= 15_000 && TEST_EMAIL_COOLDOWN_MS <= 30_000);

  const payload = buildTestEmailPayload({
    to: "admin@example.com",
    from: DEFAULT_RESEND_FROM_EMAIL,
    appUrl: "https://porto.example.com/<script>",
    sentAtIso: "2026-12-29T09:00:00.000Z",
  });
  assert.equal(payload.subject, "Tes Pengaturan Email — Porto Admin");
  assert.deepEqual(payload.to, ["admin@example.com"]);
  assert.doesNotMatch(payload.html, /<script>/);
  assert.match(payload.html, /&lt;script&gt;/);

  const ok = await sendResendEmail({
    apiKey: "re_mock_secret_1234",
    payload,
    fetchImpl: async () => new Response(JSON.stringify({ id: "test_1" }), { status: 200 }),
  });
  assert.deepEqual(ok, { ok: true });

  const fail = await sendResendEmail({
    apiKey: "re_mock_secret_1234",
    payload,
    fetchImpl: async () =>
      new Response(JSON.stringify({ message: "re_mock_secret_1234 leak" }), { status: 403 }),
  });
  assert.deepEqual(fail, { ok: false, status: 403 });

  const friendly403 = friendlyResendErrorMessage(403);
  assert.equal(friendly403.includes("re_mock_secret_1234"), false);
  assert.match(friendlyResendErrorMessage(422), /onboarding@resend\.dev/);
  assert.match(friendlyResendErrorMessage(429), /Batas laju/);
  assert.match(friendlyResendErrorMessage(500), /Gagal menghubungi/);
});
