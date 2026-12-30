import assert from "node:assert/strict";
import test from "node:test";
import {
  buildInboxReplyMailtoHref,
  buildMailtoHref,
  buildWhatsAppHref,
} from "../lib/contact-links.ts";

function parseQuery(rawQuery) {
  const result = new Map();
  if (!rawQuery) return result;
  for (const part of rawQuery.split("&")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex < 0) continue;
    const key = decodeURIComponent(part.slice(0, eqIndex));
    const value = decodeURIComponent(part.slice(eqIndex + 1));
    result.set(key, value);
  }
  return result;
}

test("buildMailtoHref produces structured EN and ID templates with %20 and CRLF (%0D%0A)", () => {
  const email = "nmuhammadfikrifadillah@gmail.com";

  const enHref = buildMailtoHref(email, { locale: "en" });
  assert.ok(enHref.startsWith(`mailto:${email}?`));
  assert.ok(!enHref.includes("+"), "mailto href must use %20 instead of +");
  assert.ok(enHref.includes("%20"));
  assert.ok(enHref.includes("%0D%0A"));
  assert.ok(enHref.length <= 1600);

  const enParams = parseQuery(enHref.split("?")[1]);
  assert.equal(enParams.get("subject"), "Portfolio Inquiry — [Topic / Project]");
  const enBody = enParams.get("body") ?? "";
  assert.match(enBody, /^Hi Nazar,\r\n/);
  assert.match(enBody, /Name: \r\n/);
  assert.match(enBody, /Company \/ Organization: \r\n/);
  assert.match(enBody, /Project \/ Inquiry Type: \r\n/);
  assert.match(enBody, /Brief Details: \r\n/);
  assert.match(enBody, /Timeline \/ Budget \(optional\): \r\n/);
  assert.match(enBody, /\r\nBest regards,$/);

  const idHref = buildMailtoHref(email, { locale: "id" });
  assert.ok(idHref.startsWith(`mailto:${email}?`));
  assert.ok(!idHref.includes("+"));
  assert.ok(idHref.includes("%0D%0A"));

  const idParams = parseQuery(idHref.split("?")[1]);
  assert.equal(idParams.get("subject"), "Kolaborasi / Proyek — [Topik]");
  const idBody = idParams.get("body") ?? "";
  assert.match(idBody, /^Halo Nazar,\r\n/);
  assert.match(idBody, /Nama: \r\n/);
  assert.match(idBody, /Instansi \/ Perusahaan: \r\n/);
  assert.match(idBody, /Keperluan \/ Jenis Proyek: \r\n/);
  assert.match(idBody, /Detail Singkat: \r\n/);
  assert.match(idBody, /Estimasi Waktu \/ Budget \(opsional\): \r\n/);
  assert.match(idBody, /\r\nTerima kasih,$/);
});

test("buildMailtoHref handles custom recipientName, invalid emails, special chars, and length limits", () => {
  assert.equal(buildMailtoHref(""), "#");
  assert.equal(buildMailtoHref("   "), "#");
  assert.equal(buildMailtoHref("not-an-email"), "#");
  assert.equal(buildMailtoHref("a@b?subject=injected"), "#");
  assert.equal(buildMailtoHref("a@b\r\nBcc:evil@x.com"), "#");
  // Regression: consecutive calls must not bypass control-char check via stateful /g regex
  assert.equal(buildMailtoHref("first\u0000@b.com"), "#");
  assert.equal(buildMailtoHref("a\u0000@b.com"), "#");
  assert.equal(buildMailtoHref("foo@bar.com%0ABcc:evil@x.com"), "#");
  assert.equal(buildMailtoHref("foo@bar.com,evil@x.com"), "#");
  assert.equal(buildMailtoHref("foo@bar.com;evil@x.com"), "#");
  assert.equal(buildMailtoHref("foo@bar.com:evil"), "#");
  assert.equal(buildMailtoHref(`${"a".repeat(1595)}@b.com`), "#");

  const customNameHref = buildMailtoHref("test@example.com", {
    locale: "en",
    recipientName: "  Nazar\nDev  ",
  });
  const customNameBody = parseQuery(customNameHref.split("?")[1]).get("body") ?? "";
  assert.match(customNameBody, /^Hi Nazar Dev,/);

  const fallbackNameHref = buildMailtoHref("test@example.com", {
    locale: "id",
    recipientName: "   ",
  });
  const fallbackNameBody = parseQuery(fallbackNameHref.split("?")[1]).get("body") ?? "";
  assert.match(fallbackNameBody, /^Halo Nazar,/);

  const specialHref = buildMailtoHref("owner+site@example.com", {
    subject: "A & B? #1 — Collab 🚀\r\nBcc: evil@example.com",
    body: "Line 1 & more?\nLine 2 #hash 🚀\rLine 3",
  });
  assert.ok(specialHref.startsWith("mailto:owner+site@example.com?"));
  const specialParams = parseQuery(specialHref.slice(specialHref.indexOf("?") + 1));
  assert.equal(specialParams.get("subject"), "A & B? #1 — Collab 🚀 Bcc: evil@example.com");
  assert.equal(specialParams.get("body"), "Line 1 & more?\r\nLine 2 #hash 🚀\r\nLine 3");
  assert.ok(!specialHref.slice(specialHref.indexOf("?") + 1).includes("+"));

  const longHref = buildMailtoHref("owner@example.com", {
    subject: "Long ".repeat(100),
    body: "Halo 🚀 & test ".repeat(300),
  });
  assert.ok(longHref.length <= 1600, `Expected <= 1600 chars, got ${longHref.length}`);
  assert.doesNotThrow(() => decodeURIComponent(longHref.slice(longHref.indexOf("?") + 1)));
});

test("buildWhatsAppHref appends EN/ID template safely and preserves custom text query", () => {
  const enHref = buildWhatsAppHref("https://wa.me/6285877101785", { locale: "en" });
  assert.ok(enHref.startsWith("https://wa.me/6285877101785?text="));
  assert.ok(!enHref.includes("+"));
  assert.ok(enHref.includes("%20"));
  assert.ok(enHref.includes("%0A"));
  assert.ok(!enHref.includes("%0D%0A"));
  const enText = parseQuery(enHref.split("?")[1]).get("text") ?? "";
  assert.match(enText, /^Hi Nazar, I found your portfolio and would like to discuss a project\.\n/);
  assert.match(enText, /Name: \n/);
  assert.match(enText, /Company \/ Role: \n/);
  assert.match(enText, /Topic: \n/);
  assert.match(enText, /Brief Details: $/);

  const idHref = buildWhatsAppHref("https://wa.me/6285877101785", { locale: "id" });
  const idText = parseQuery(idHref.split("?")[1]).get("text") ?? "";
  assert.match(
    idText,
    /^Halo Nazar, saya melihat portofolio Anda dan ingin berdiskusi terkait proyek\/kolaborasi\.\n/,
  );
  assert.match(idText, /Nama: \n/);
  assert.match(idText, /Instansi \/ Peran: \n/);
  assert.match(idText, /Keperluan: \n/);
  assert.match(idText, /Detail Singkat: $/);

  // Preserve owner-configured custom text query verbatim
  const custom = "https://wa.me/6285877101785?text=Custom%20Admin%20Greeting";
  assert.equal(buildWhatsAppHref(custom, { locale: "id" }), custom);
  assert.equal(buildWhatsAppHref(custom, { locale: "en", text: "Override attempt" }), custom);

  // Use &text= when other query params exist without text
  const apiUrl = "https://api.whatsapp.com/send?phone=6285877101785";
  const withText = buildWhatsAppHref(apiUrl, { locale: "en" });
  assert.ok(withText.startsWith(`${apiUrl}&text=`));
  assert.ok(withText.includes("%20"));
  assert.ok(!withText.includes("+"));

  // Replace empty text= instead of duplicating it, and keep hash fragment
  const emptyTextUrl = "https://api.whatsapp.com/send?phone=6285877101785&text=#top";
  const replaced = buildWhatsAppHref(emptyTextUrl, { locale: "id" });
  assert.match(replaced, /^https:\/\/api\.whatsapp\.com\/send\?phone=6285877101785&text=Halo%20Nazar/);
  assert.ok(replaced.endsWith("#top"));
  assert.equal((replaced.match(/text=/gi) ?? []).length, 1);

  // app_absent=0 without text still appends &text=
  const appAbsentUrl = "https://api.whatsapp.com/send?phone=6285877101785&app_absent=0";
  const withAppAbsent = buildWhatsAppHref(appAbsentUrl, { locale: "id" });
  assert.ok(withAppAbsent.startsWith(`${appAbsentUrl}&text=`));
  assert.ok(withAppAbsent.includes("%20"));
  assert.ok(!withAppAbsent.includes("+"));

  // Non-WhatsApp http/https URLs are returned trimmed and untouched; dangerous schemes become #
  assert.equal(buildWhatsAppHref("  https://example.com/chat  ", { locale: "en" }), "https://example.com/chat");
  assert.equal(buildWhatsAppHref("http://wa.me/6285877101785", { locale: "en" }), "http://wa.me/6285877101785");
  assert.equal(buildWhatsAppHref("javascript:alert(1)", { locale: "en" }), "#");
  assert.equal(buildWhatsAppHref("  \tJaVa\u0000Script:alert(1)", { locale: "en" }), "#");
  assert.equal(buildWhatsAppHref("data:text/html,<script>alert(1)</script>", { locale: "en" }), "#");
  assert.equal(buildWhatsAppHref("vbscript:msgbox(1)", { locale: "en" }), "#");
  assert.equal(buildWhatsAppHref("  ", { locale: "en" }), "");
});

test("buildInboxReplyMailtoHref formats safe replies and truncates long sender names", () => {
  const idReply = buildInboxReplyMailtoHref("budi@example.com", "Budi & Rekan? #1\r\nBcc:evil@x.com", "id");
  assert.ok(idReply.startsWith("mailto:budi@example.com?"));
  assert.ok(!idReply.includes("+"));
  assert.ok(idReply.includes("%0D%0A"));
  const idParams = parseQuery(idReply.split("?")[1]);
  assert.equal(idParams.get("subject"), "Re: Pesan dari Budi & Rekan? #1 Bcc:evil@x.com");
  assert.match(idParams.get("body") ?? "", /^Halo Budi & Rekan\? #1 Bcc:evil@x\.com,\r\n/);

  const enReply = buildInboxReplyMailtoHref("alex@example.com", "Alex", "en");
  const enParams = parseQuery(enReply.split("?")[1]);
  assert.equal(enParams.get("subject"), "Re: Your message — Nazar Portfolio");
  assert.match(enParams.get("body") ?? "", /^Hi Alex,\r\n/);

  const blankSender = buildInboxReplyMailtoHref("anon@example.com", "   ", "id");
  const blankParams = parseQuery(blankSender.split("?")[1]);
  assert.equal(blankParams.get("subject"), "Re: Pesan dari Portofolio");
  assert.match(blankParams.get("body") ?? "", /^Halo,\r\n/);

  const veryLongSender = "SangatPanjang ".repeat(40);
  const longReply = buildInboxReplyMailtoHref("long@example.com", veryLongSender, "id");
  assert.ok(longReply.length <= 1600);
  const longParams = parseQuery(longReply.split("?")[1]);
  assert.ok((longParams.get("subject") ?? "").length <= "Re: Pesan dari ".length + 80);

  assert.equal(buildInboxReplyMailtoHref("", "Budi", "id"), "#");
});
