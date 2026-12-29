import assert from "node:assert/strict";
import test from "node:test";
import {
  mergeTranslationsJson,
  normalizeLocale,
  parseLocaleCookie,
  parseTranslationsJson,
  pickLocalizedStringList,
  pickLocalizedText,
  serializeTranslationsJson,
} from "../lib/i18n-content.ts";

test("normalizes locales and parses nazar_locale cookie safely", () => {
  assert.equal(normalizeLocale("id"), "id");
  assert.equal(normalizeLocale("en"), "en");
  assert.equal(normalizeLocale("fr"), "en");
  assert.equal(normalizeLocale(undefined), "en");

  assert.equal(parseLocaleCookie("foo=bar; nazar_locale=id; baz=1"), "id");
  assert.equal(parseLocaleCookie("nazar_locale=en"), "en");
  assert.equal(parseLocaleCookie("nazar_locale=invalid"), null);
  assert.equal(parseLocaleCookie(null), null);
});

test("parses and serializes translations_json with safe fallbacks", () => {
  assert.deepEqual(parseTranslationsJson(null), {});
  assert.deepEqual(parseTranslationsJson(""), {});
  assert.deepEqual(parseTranslationsJson("{bad json"), {});
  assert.deepEqual(parseTranslationsJson('["not-an-object"]'), {});

  const serialized = serializeTranslationsJson(
    {
      en: { description: "  Hello world  ", ignored: "nope", empty: "   " },
      id: { description: "Halo dunia", statuses: [" Satu ", "", "Dua"] },
    },
    ["description", "statuses"],
  );
  assert.ok(serialized);
  const parsed = parseTranslationsJson(serialized);
  assert.deepEqual(parsed, {
    en: { description: "Hello world" },
    id: { description: "Halo dunia", statuses: ["Satu", "Dua"] },
  });

  assert.equal(serializeTranslationsJson({ en: { description: "   " } }), null);
});

test("picks localized text and string lists with fallback to base value", () => {
  const translations = {
    en: { description: "English desc", statuses: ["Student", "Open"] },
    id: { description: "Deskripsi ID" },
  };

  assert.equal(pickLocalizedText("Base", translations, "en", "description"), "English desc");
  assert.equal(pickLocalizedText("Base", translations, "id", "description"), "Deskripsi ID");
  assert.equal(pickLocalizedText("Base", translations, "id", "caseStudyRole"), "Base");
  assert.equal(pickLocalizedText("Base", "{invalid", "en", "description"), "Base");

  assert.deepEqual(pickLocalizedStringList(["Base"], translations, "en", "statuses"), [
    "Student",
    "Open",
  ]);
  assert.deepEqual(pickLocalizedStringList(["Base"], translations, "id", "statuses"), [
    "Base",
  ]);
});

test("merges partial translation updates without wiping untouched locales", () => {
  const existing = JSON.stringify({
    en: { description: "Old EN", caseStudyRole: "Lead" },
    id: { description: "Lama ID" },
  });

  // Omitting incoming preserves existing completely.
  assert.equal(mergeTranslationsJson(existing, undefined), existing);

  // Patching only EN description keeps EN caseStudyRole and entire ID locale.
  const merged = parseTranslationsJson(
    mergeTranslationsJson(existing, { en: { description: "New EN" } }),
  );
  assert.deepEqual(merged, {
    en: { description: "New EN", caseStudyRole: "Lead" },
    id: { description: "Lama ID" },
  });

  // Explicit empty string removes only that override field.
  const cleared = parseTranslationsJson(
    mergeTranslationsJson(existing, { en: { caseStudyRole: "" } }),
  );
  assert.deepEqual(cleared, {
    en: { description: "Old EN" },
    id: { description: "Lama ID" },
  });
});
