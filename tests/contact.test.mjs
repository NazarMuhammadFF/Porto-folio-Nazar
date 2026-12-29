import assert from "node:assert/strict";
import test from "node:test";
import { createRateLimiter, sanitizeContactPayload } from "../lib/contact-shared.ts";

test("validates contact form payload and silently catches honeypot", () => {
  assert.equal(sanitizeContactPayload(null).ok, false);
  assert.equal(
    sanitizeContactPayload({ name: "A", email: "bad", body: "short" }).ok,
    false,
  );

  const bot = sanitizeContactPayload({
    name: "Spam Bot",
    email: "bot@example.com",
    body: "Buy cheap links right now!",
    website: "https://spam.example",
  });
  assert.deepEqual(bot, { ok: true, honeypot: true });

  const valid = sanitizeContactPayload({
    name: "Budi",
    email: "budi@example.com",
    body: "Halo, saya tertarik kolaborasi proyek game.",
  });
  assert.deepEqual(valid, {
    ok: true,
    honeypot: false,
    data: {
      name: "Budi",
      email: "budi@example.com",
      body: "Halo, saya tertarik kolaborasi proyek game.",
    },
  });
});

test("returns localized validation errors and error codes for EN and ID", () => {
  const enErr = sanitizeContactPayload({ name: "A", email: "bad", body: "short", locale: "en" });
  assert.equal(enErr.ok, false);
  if (!enErr.ok) {
    assert.equal(enErr.code, "invalid_name");
    assert.match(enErr.error, /between 2 and 100 characters/i);
  }

  const idErr = sanitizeContactPayload({ name: "Budi", email: "bad", body: "short", locale: "id" });
  assert.equal(idErr.ok, false);
  if (!idErr.ok) {
    assert.equal(idErr.code, "invalid_email");
    assert.match(idErr.error, /email tidak valid/i);
  }
});

test("enforces basic sliding-window rate limit for contact submissions", () => {
  const limiter = createRateLimiter(2, 10_000);
  assert.equal(limiter.allow("ip-1", 1000), true);
  assert.equal(limiter.allow("ip-1", 2000), true);
  assert.equal(limiter.allow("ip-1", 3000), false);
  assert.equal(limiter.allow("ip-2", 3000), true);
  assert.equal(limiter.allow("ip-1", 12_000), true);
});
