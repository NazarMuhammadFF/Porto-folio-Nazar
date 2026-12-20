import assert from "node:assert/strict";
import test from "node:test";
import {
  hashPassword,
  parseCookieHeader,
  safeRedirectPath,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "../lib/auth-crypto.ts";

test("hashes and verifies admin passwords with PBKDF2-SHA256", async () => {
  const stored = await hashPassword("super-secret-pass", 10_000);
  assert.match(stored, /^pbkdf2\$10000\$/);
  assert.equal(await verifyPassword("super-secret-pass", stored), true);
  assert.equal(await verifyPassword("wrong-pass", stored), false);
  assert.equal(await verifyPassword("super-secret-pass", "invalid-format"), false);
});

test("signs, verifies, rejects tampered and expired session tokens", async () => {
  const secret = "test-session-secret-at-least-32-bytes-long";
  const now = 1_700_000_000_000;
  const token = await signSessionToken(secret, now, 60);

  const valid = await verifySessionToken(token, secret, now + 10_000);
  assert.ok(valid);
  assert.equal(valid.role, "admin");

  assert.equal(await verifySessionToken(token, "different-secret-value-1234", now), null);
  assert.equal(await verifySessionToken(`${token}x`, secret, now), null);
  assert.equal(await verifySessionToken(token, secret, now + 61_000), null);
});

test("parses session cookie and sanitizes redirect paths", () => {
  const cookieHeader = `foo=bar; ${SESSION_COOKIE_NAME}=abc%2Edef; theme=dark`;
  assert.equal(parseCookieHeader(cookieHeader, SESSION_COOKIE_NAME), "abc.def");
  assert.equal(parseCookieHeader(cookieHeader, "missing"), null);

  assert.equal(safeRedirectPath("/admin/projects"), "/admin/projects");
  assert.equal(safeRedirectPath("/admin/login"), "/admin");
  assert.equal(safeRedirectPath("https://evil.example"), "/admin");
  assert.equal(safeRedirectPath("//evil.example"), "/admin");
});
