import assert from "node:assert/strict";
import test from "node:test";
import {
  buildContactNotificationPayload,
  escapeHtml,
  isSafeEmailHeaderValue,
  sanitizeHeaderValue,
  sendContactNotificationEmail,
} from "../lib/contact-notification.ts";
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

test("escapes HTML and strips CRLF/control chars from contact notification email payload", () => {
  assert.equal(escapeHtml(`<script>"a"&'b'</script>`), "&lt;script&gt;&quot;a&quot;&amp;&#39;b&#39;&lt;/script&gt;");
  assert.equal(sanitizeHeaderValue("Budi\r\nBcc: evil@example.com\u0000"), "Budi Bcc: evil@example.com");
  assert.equal(isSafeEmailHeaderValue("valid@example.com"), true);
  assert.equal(isSafeEmailHeaderValue("bad@example.com\r\nBcc: x@y.com"), false);

  const payload = buildContactNotificationPayload({
    to: "owner@example.com",
    from: "Porto Admin <onboarding@resend.dev>",
    appUrl: "https://porto-folio-nazar.nazargtx123.workers.dev/ignored?x=1",
    messageId: 42,
    receivedAtIso: "2026-12-30T15:00:00.000Z",
    message: {
      name: "Budi\r\nBcc: attacker@evil.test <b>Bold</b>",
      email: "visitor@example.com",
      body: "Halo <img src=x onerror=alert(1)>\nBaris ke-2 & \"quote\" 'single'",
    },
  });

  assert.equal(payload.from, "Porto Admin <onboarding@resend.dev>");
  assert.deepEqual(payload.to, ["owner@example.com"]);
  assert.equal(payload.reply_to, "visitor@example.com");
  assert.equal(/[\r\n]/.test(payload.subject), false);
  assert.equal(payload.html.includes("<img"), false);
  assert.equal(payload.html.includes("<b>Bold</b>"), false);
  assert.equal(payload.html.includes("&lt;img src=x onerror=alert(1)&gt;<br />Baris ke-2 &amp; &quot;quote&quot; &#39;single&#39;"), true);
  assert.equal(payload.html.includes("https://porto-folio-nazar.nazargtx123.workers.dev/admin/inbox"), false);
});

test("omits reply_to on CRLF-tainted visitor email and includes clean inbox link when appUrl is valid", () => {
  const payload = buildContactNotificationPayload({
    to: "owner@example.com",
    from: "Porto Admin <onboarding@resend.dev>",
    appUrl: "https://porto-folio-nazar.nazargtx123.workers.dev",
    messageId: 7,
    message: {
      name: "Siti",
      email: "siti@example.com\r\nBcc: evil@example.com",
      body: "Testing safe reply_to omission.",
    },
  });

  assert.equal("reply_to" in payload, false);
  assert.equal(payload.html.includes("https://porto-folio-nazar.nazargtx123.workers.dev/admin/inbox"), true);
  assert.equal(payload.text.includes("https://porto-folio-nazar.nazargtx123.workers.dev/admin/inbox"), true);
});

test("sendContactNotificationEmail skips silently when unconfigured and stays non-blocking on Resend failure", async () => {
  let fetchCalls = 0;
  const skippedNoKey = await sendContactNotificationEmail({
    apiKey: "",
    to: "owner@example.com",
    from: "Porto Admin <onboarding@resend.dev>",
    message: { name: "Budi", email: "budi@example.com", body: "Halo dunia ini pesan tes." },
    fetchImpl: async () => {
      fetchCalls += 1;
      return new Response("{}", { status: 200 });
    },
  });
  assert.deepEqual(skippedNoKey, { sent: false, skipped: true, reason: "not_configured" });
  assert.equal(fetchCalls, 0);

  const skippedBadTo = await sendContactNotificationEmail({
    apiKey: "re_test_key_never_logged",
    to: "invalid-email",
    from: "Porto Admin <onboarding@resend.dev>",
    message: { name: "Budi", email: "budi@example.com", body: "Halo dunia ini pesan tes." },
    fetchImpl: async () => {
      fetchCalls += 1;
      return new Response("{}", { status: 200 });
    },
  });
  assert.deepEqual(skippedBadTo, { sent: false, skipped: true, reason: "not_configured" });
  assert.equal(fetchCalls, 0);

  let capturedUrl = "";
  let capturedAuth = "";
  let capturedBody = null;
  const sentOk = await sendContactNotificationEmail({
    apiKey: "re_test_key_never_logged",
    to: "owner@example.com",
    from: "Porto Admin <onboarding@resend.dev>",
    message: { name: "Budi", email: "budi@example.com", body: "Halo dunia ini pesan tes." },
    messageId: 99,
    fetchImpl: async (url, init) => {
      capturedUrl = String(url);
      capturedAuth = init?.headers?.authorization ?? "";
      capturedBody = JSON.parse(String(init?.body ?? "{}"));
      return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
    },
  });
  assert.deepEqual(sentOk, { sent: true, skipped: false });
  assert.equal(capturedUrl, "https://api.resend.com/emails");
  assert.equal(capturedAuth, "Bearer re_test_key_never_logged");
  assert.equal(capturedBody.reply_to, "budi@example.com");
  assert.equal(capturedBody.from, "Porto Admin <onboarding@resend.dev>");
  assert.deepEqual(capturedBody.to, ["owner@example.com"]);

  const logs = [];
  const httpFail = await sendContactNotificationEmail({
    apiKey: "re_super_secret_should_not_appear",
    to: "owner@example.com",
    from: "Porto Admin <onboarding@resend.dev>",
    message: { name: "Budi", email: "budi@example.com", body: "Halo dunia ini pesan tes." },
    logError: (msg) => logs.push(msg),
    fetchImpl: async () => new Response("rejected re_super_secret_should_not_appear", { status: 422 }),
  });
  assert.deepEqual(httpFail, { sent: false, skipped: false, reason: "http_error", status: 422 });
  assert.equal(logs.some((line) => line.includes("re_super_secret_should_not_appear")), false);
  assert.equal(logs.some((line) => line.includes("422")), true);

  const netLogs = [];
  const netFail = await sendContactNotificationEmail({
    apiKey: "re_super_secret_should_not_appear",
    to: "owner@example.com",
    from: "Porto Admin <onboarding@resend.dev>",
    message: { name: "Budi", email: "budi@example.com", body: "Halo dunia ini pesan tes." },
    logError: (msg) => netLogs.push(msg),
    fetchImpl: async () => {
      throw new TypeError("fetch failed re_super_secret_should_not_appear");
    },
  });
  assert.deepEqual(netFail, { sent: false, skipped: false, reason: "network_error" });
  assert.equal(netLogs.some((line) => line.includes("re_super_secret_should_not_appear")), false);
  assert.equal(netLogs.some((line) => line.includes("TypeError")), true);
});
