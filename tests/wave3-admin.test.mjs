import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import {
  mergeToolGroupTranslationsJson,
  parseToolGroupTargetCard,
  parseTranslationsJson,
} from "../lib/i18n-content.ts";
import { getCloudinaryPosterUrl } from "../lib/media.ts";
import {
  distributeToolGroupsToCards,
  resolveCardKeyForGroup,
} from "../data/disciplineDeck.ts";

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

const {
  isPlaceholderSocialUrl,
  isValidOptionalPosterOffset,
  sanitizePosterOffsetSeconds,
  sanitizeTargetCard,
  sanitizeUrl,
} = await import("../lib/admin-validation.ts");

const RANATA_VIDEO =
  "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-ranata-hr-v2.mp4";

test("explicit targetCard keeps renamed tool groups in the intended Tarot orbit bucket", () => {
  assert.equal(resolveCardKeyForGroup("Desain"), "frontend");
  assert.equal(resolveCardKeyForGroup("Desain", "design"), "design");
  assert.equal(resolveCardKeyForGroup("Alat Lainnya", "ai"), "ai");
  assert.equal(resolveCardKeyForGroup("Design", ""), "design");
  assert.equal(resolveCardKeyForGroup("Design", undefined), "design");

  const distributed = distributeToolGroupsToCards([
    { label: "Desain", targetCard: "design", items: ["Figma", "Framer"] },
    { label: "Platform", targetCard: "", items: ["Firebase", "Supabase", "GitHub", "Vercel"] },
    { label: "Eksperimen", targetCard: "game", items: ["Godot"] },
    { label: "Misc", targetCard: "", items: ["Docker"] },
  ]);

  assert.deepEqual(distributed.design, ["Figma", "Framer"]);
  assert.deepEqual(distributed.game, ["Firebase", "Godot"]);
  assert.deepEqual(distributed.frontend, ["Supabase", "GitHub", "Vercel", "Docker"]);
  assert.deepEqual(distributed.ai, []);
});

test("toolGroup targetCard persists safely inside translations_json without breaking EN/ID", () => {
  assert.equal(sanitizeTargetCard("DESIGN"), "design");
  assert.equal(sanitizeTargetCard("invalid"), "");
  assert.equal(sanitizeTargetCard("  "), "");

  const existing = JSON.stringify({
    en: { label: "Design" },
    id: { label: "Desain" },
  });
  const saved = mergeToolGroupTranslationsJson(existing, { id: { label: "Desain UI" } }, "design");
  assert.ok(saved);
  assert.equal(parseToolGroupTargetCard(saved), "design");
  assert.deepEqual(parseTranslationsJson(saved), {
    en: { label: "Design" },
    id: { label: "Desain UI" },
  });

  // Clearing targetCard removes it while keeping EN/ID intact.
  const cleared = mergeToolGroupTranslationsJson(saved, undefined, "");
  assert.equal(parseToolGroupTargetCard(cleared), undefined);
  assert.deepEqual(parseTranslationsJson(cleared), {
    en: { label: "Design" },
    id: { label: "Desain UI" },
  });

  // Preserves targetCard when omitted (undefined).
  const preserved = mergeToolGroupTranslationsJson(saved, { en: { label: "UI Design" } }, undefined);
  assert.equal(parseToolGroupTargetCard(preserved), "design");

  // Keeps targetCard even when EN and ID labels are empty.
  const targetOnly = mergeToolGroupTranslationsJson(null, {}, "ai");
  assert.equal(parseToolGroupTargetCard(targetOnly), "ai");
});

test("whitespace-only poster offsets become null (not 0) and backslash URLs are rejected", () => {
  assert.equal(sanitizePosterOffsetSeconds("   "), null);
  assert.equal(sanitizePosterOffsetSeconds("\t\n"), null);
  assert.equal(isValidOptionalPosterOffset("   "), true);
  assert.equal(
    getCloudinaryPosterUrl(RANATA_VIDEO, "   "),
    "https://res.cloudinary.com/qaaiqqma/video/upload/so_32,f_auto,q_auto/porto-cover-ranata-hr-v2.jpg",
  );

  assert.equal(sanitizeUrl("\\\\evil.com"), "");
  assert.equal(sanitizeUrl("/\\evil.com"), "");
  assert.equal(sanitizeUrl("\\evil.com"), "");
  assert.equal(sanitizeUrl("//evil.com"), "");
  assert.equal(sanitizeUrl("/images/ok.png"), "/images/ok.png");
  assert.equal(sanitizeUrl("https://example.com/demo"), "https://example.com/demo");
});

test("isPlaceholderSocialUrl flags empty and root GitHub/LinkedIn URLs only", () => {
  assert.equal(isPlaceholderSocialUrl(""), true);
  assert.equal(isPlaceholderSocialUrl("   "), true);
  assert.equal(isPlaceholderSocialUrl("#"), true);
  assert.equal(isPlaceholderSocialUrl("https://github.com/"), true);
  assert.equal(isPlaceholderSocialUrl("https://github.com"), true);
  assert.equal(isPlaceholderSocialUrl("https://www.linkedin.com///"), true);
  assert.equal(isPlaceholderSocialUrl("https://linkedin.com/"), true);
  assert.equal(isPlaceholderSocialUrl("https://github.com/nazar"), false);
  assert.equal(isPlaceholderSocialUrl("https://linkedin.com/in/nazar"), false);
});

test("Wave 3 UI/admin wiring checks", async () => {
  const [
    navbar,
    footer,
    hero,
    about,
    profileForm,
    previewPane,
    skillsManager,
    projectsManager,
    adminNav,
    timelineManager,
    toolIcon,
  ] = await Promise.all([
    readFile(new URL("../components/layout/Navbar.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/layout/Footer.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/sections/HeroSection.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/sections/AboutSection.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/admin/ProfileForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/admin/PreviewPane.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/admin/SkillsToolsManager.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/admin/ProjectsManager.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/admin/AdminNav.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/admin/TimelineManager.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/ui/ToolIcon.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(navbar, /\{profile\?\.displayName \?\? "Nazar"\}<span>\.<\/span>/);
  assert.match(navbar, /trackEvent\(\{ eventType: "cv_download", target: "navbar_cv" \}\)/);
  assert.match(navbar, /trackEvent\(\{ eventType: "cv_download", target: "navbar_mobile_cv" \}\)/);

  assert.match(footer, /isPlaceholderSocialUrl/);
  assert.match(footer, /trackEvent\(\{ eventType: "contact_click", target: "footer_github" \}\)/);
  assert.match(footer, /trackEvent\(\{ eventType: "contact_click", target: "footer_linkedin" \}\)/);
  assert.match(footer, /trackEvent\(\{ eventType: "contact_click", target: "footer_email" \}\)/);

  assert.match(hero, /isPlaceholderSocialUrl/);
  assert.doesNotMatch(hero, /"https:\/\/github\.com\/"/);
  assert.doesNotMatch(hero, /"https:\/\/linkedin\.com\/"/);

  assert.match(about, /isAvailabilityStatus/);
  assert.doesNotMatch(about, /index > 1 \? "available"/);

  assert.match(profileForm, /<HeroNAnatomy/);
  assert.match(profileForm, /pixel mosaic/i);
  assert.match(profileForm, /isPlaceholderSocialUrl/);

  assert.match(previewPane, /_preview_locale=/);
  assert.match(previewPane, /_preview_theme=/);
  assert.match(previewPane, /aria-label="Bahasa preview"/);
  assert.match(previewPane, /aria-label="Tema preview"/);

  assert.match(skillsManager, /Kartu Orbit/);
  assert.match(skillsManager, /<ToolIcon /);
  assert.match(skillsManager, /hasBrandToolIcon/);
  assert.match(skillsManager, /MAX_DISCIPLINE_CARDS/);
  assert.match(skillsManager, /Array\.isArray\(data\.skills\)/);
  assert.match(skillsManager, /Array\.isArray\(data\.toolGroups\)/);
  assert.match(skillsManager, /readOnly/);

  assert.match(projectsManager, /href=\{`\/projects\/\$\{project\.slug\}`\}/);
  assert.match(adminNav, /Draft Preview/);
  assert.match(timelineManager, /compareYearsDesc/);
  assert.match(toolIcon, /export function hasBrandToolIcon/);
});
