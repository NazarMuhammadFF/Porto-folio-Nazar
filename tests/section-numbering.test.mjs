import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { dictionaries } from "../lib/i18n.ts";
import {
  buildSectionNumbers,
  formatSectionEyebrow,
  formatSectionNumber,
} from "../lib/section-numbering.ts";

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

const { DEFAULT_SECTION_ORDER } = await import("../lib/admin-validation.ts");

test("formatSectionNumber pads positions and guards invalid input", () => {
  assert.equal(formatSectionNumber(1), "01");
  assert.equal(formatSectionNumber(6), "06");
  assert.equal(formatSectionNumber(10), "10");
  assert.equal(formatSectionNumber(12), "12");
  assert.equal(formatSectionNumber(0), "01");
  assert.equal(formatSectionNumber(-3), "01");
  assert.equal(formatSectionNumber(2.9), "02");
  assert.equal(formatSectionNumber(Number.NaN), "01");
});

test("formatSectionEyebrow combines number and label cleanly", () => {
  assert.equal(formatSectionEyebrow("01", "Disciplines"), "01 / Disciplines");
  assert.equal(formatSectionEyebrow(" 03 ", " Indeks Proyek "), "03 / Indeks Proyek");
  assert.equal(formatSectionEyebrow(undefined, "Method"), "Method");
  assert.equal(formatSectionEyebrow("", "About"), "About");
  assert.equal(formatSectionEyebrow("04", ""), "04");
});

test("buildSectionNumbers handles default, reversed, and custom orders", () => {
  assert.deepEqual(buildSectionNumbers(DEFAULT_SECTION_ORDER), {
    skills: "01",
    featured: "02",
    projects: "03",
    process: "04",
    about: "05",
    contact: "06",
  });

  const reversed = [...DEFAULT_SECTION_ORDER].reverse();
  assert.deepEqual(buildSectionNumbers(reversed), {
    contact: "01",
    about: "02",
    process: "03",
    projects: "04",
    featured: "05",
    skills: "06",
  });

  const custom = ["projects", "skills", "about", "featured", "process", "contact"];
  assert.deepEqual(buildSectionNumbers(custom), {
    projects: "01",
    skills: "02",
    about: "03",
    featured: "04",
    process: "05",
    contact: "06",
  });
});

test("buildSectionNumbers keeps numbers contiguous when sections are hidden or duplicated", () => {
  assert.deepEqual(
    buildSectionNumbers(DEFAULT_SECTION_ORDER, { hidden: ["featured"] }),
    {
      skills: "01",
      projects: "02",
      process: "03",
      about: "04",
      contact: "05",
    },
  );

  assert.deepEqual(
    buildSectionNumbers(["contact", "featured", "about", "projects"], {
      hidden: ["featured", "about"],
    }),
    {
      contact: "01",
      projects: "02",
    },
  );

  assert.deepEqual(
    buildSectionNumbers(["projects", "projects", "skills", "skills"]),
    {
      projects: "01",
      skills: "02",
    },
  );

  assert.deepEqual(buildSectionNumbers([]), {});
});

test("EN and ID i18n section eyebrows contain no hardcoded numeric prefixes", () => {
  const sectionIds = DEFAULT_SECTION_ORDER;
  for (const locale of ["en", "id"]) {
    const dict = dictionaries[locale];
    for (const id of sectionIds) {
      const eyebrow = dict[id].eyebrow;
      assert.doesNotMatch(
        eyebrow,
        /^\s*\d+\s*\//,
        `${locale}.${id}.eyebrow should not hardcode a leading section number: "${eyebrow}"`,
      );
      assert.ok(eyebrow.trim().length > 0, `${locale}.${id}.eyebrow should not be empty`);
    }
  }

  const numbers = buildSectionNumbers(["contact", "projects", "skills", "featured", "process", "about"]);
  assert.equal(formatSectionEyebrow(numbers.contact, dictionaries.en.contact.eyebrow), "01 / Start a conversation");
  assert.equal(formatSectionEyebrow(numbers.contact, dictionaries.id.contact.eyebrow), "01 / Mulai percakapan");
  assert.equal(formatSectionEyebrow(numbers.projects, dictionaries.en.projects.eyebrow), "02 / Project Index");
  assert.equal(formatSectionEyebrow(numbers.projects, dictionaries.id.projects.eyebrow), "02 / Indeks Proyek");
});
