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

const {
  DEFAULT_SECTION_ORDER,
  isValidOptionalPosterOffset,
  sanitizeDevelopmentStage,
  sanitizePosterOffsetSeconds,
  sanitizeSectionOrder,
  sanitizeUrl,
  sanitizeUrlList,
  stripPartnerFromTranslationsInput,
} = await import("../lib/admin-validation.ts");

test("D1 migration and idempotent seed SQL apply cleanly on SQLite", async () => {
  const [
    hostingRaw,
    migrationSql,
    contextMigrationSql,
    timelineMigrationSql,
    sectionOrderMigrationSql,
    adminSettingsMigrationSql,
    translationsMigrationSql,
    passwordResetsMigrationSql,
    emailSettingsMigrationSql,
    projectStageMigrationSql,
    seedSql,
  ] = await Promise.all([
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0000_wakeful_jackal.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0001_lively_firelord.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0002_solid_bloodstorm.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0003_fancy_gambit.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0004_hard_carlie_cooper.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0005_bilingual_translations.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0006_admin_password_resets.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0007_admin_email_settings.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0008_project_stage_and_poster_offset.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/seed.sql", import.meta.url), "utf8"),
  ]);

  const hosting = JSON.parse(hostingRaw);
  assert.equal(hosting.d1, "DB");
  assert.ok(hosting.r2 === null || hosting.r2 === "MEDIA");

  const db = new DatabaseSync(":memory:");
  try {
    const execMigration = (sqlText) => {
      const statements = sqlText
        .split("--> statement-breakpoint")
        .map((part) => part.trim())
        .filter(Boolean);
      for (const stmt of statements) {
        db.exec(stmt);
      }
    };

    execMigration(migrationSql);
    execMigration(contextMigrationSql);
    execMigration(timelineMigrationSql);
    execMigration(sectionOrderMigrationSql);
    execMigration(adminSettingsMigrationSql);
    execMigration(translationsMigrationSql);
    execMigration(passwordResetsMigrationSql);
    execMigration(emailSettingsMigrationSql);
    execMigration(projectStageMigrationSql);

    // Apply seed twice to prove idempotency.
    db.exec(seedSql);
    db.exec(seedSql);

    for (const table of ["projects", "site_profile", "skills", "tools", "timeline_items"]) {
      const cols = db
        .prepare(`PRAGMA table_info(${table})`)
        .all()
        .map((row) => row.name);
      assert.ok(cols.includes("translations_json"), `${table} should have translations_json`);
      const rows = db.prepare(`SELECT translations_json FROM ${table}`).all();
      assert.ok(rows.length > 0, `${table} should have seeded rows`);
      for (const row of rows) {
        const parsed = JSON.parse(row.translations_json);
        assert.ok(parsed.en && parsed.id, `${table} rows should include en and id translations`);
      }
    }

    const projectColumns = db
      .prepare("PRAGMA table_info(projects)")
      .all()
      .map((row) => row.name);
    assert.ok(projectColumns.includes("project_context"));
    assert.ok(projectColumns.includes("partner_name"));
    assert.ok(projectColumns.includes("partner_url"));
    assert.ok(projectColumns.includes("development_stage"));
    assert.ok(projectColumns.includes("poster_offset_seconds"));

    const seededStages = db
      .prepare("SELECT slug, development_stage, poster_offset_seconds FROM projects ORDER BY sort_order")
      .all()
      .map((row) => ({ ...row }));
    assert.deepEqual(seededStages, [
      { slug: "ranata-hr", development_stage: "completed", poster_offset_seconds: null },
      { slug: "semestakos", development_stage: "completed", poster_offset_seconds: null },
      { slug: "menuflip", development_stage: "in_development", poster_offset_seconds: null },
      { slug: "grahita-the-burden-of-empathy", development_stage: "completed", poster_offset_seconds: null },
      { slug: "kopi-rona", development_stage: "completed", poster_offset_seconds: null },
      { slug: "cloudkilat-web-redesign", development_stage: "prototype", poster_offset_seconds: null },
      { slug: "retro-handheld-console-ui", development_stage: "prototype", poster_offset_seconds: null },
    ]);

    const profileColumns = db
      .prepare("PRAGMA table_info(site_profile)")
      .all()
      .map((row) => row.name);
    assert.ok(profileColumns.includes("section_order_json"));

    const seededContexts = db
      .prepare("SELECT slug, project_context, partner_name, partner_url FROM projects ORDER BY sort_order")
      .all()
      .map((row) => ({ ...row }));
    assert.deepEqual(seededContexts, [
      { slug: "ranata-hr", project_context: "internship", partner_name: "PT. Ranata Air Network", partner_url: "" },
      { slug: "semestakos", project_context: "independent", partner_name: "", partner_url: "" },
      { slug: "menuflip", project_context: "independent", partner_name: "", partner_url: "" },
      { slug: "grahita-the-burden-of-empathy", project_context: "collaboration", partner_name: "Tugas Besar Unjani", partner_url: "" },
      { slug: "kopi-rona", project_context: "independent", partner_name: "", partner_url: "" },
      { slug: "cloudkilat-web-redesign", project_context: "internship", partner_name: "PT. Infinys", partner_url: "" },
      { slug: "retro-handheld-console-ui", project_context: "independent", partner_name: "", partner_url: "" },
    ]);

    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
      .map((row) => row.name);

    assert.deepEqual(tables, [
      "admin_password_resets",
      "admin_settings",
      "analytics_events",
      "messages",
      "projects",
      "site_profile",
      "skills",
      "timeline_items",
      "tools",
    ]);

    const adminSettingsColumns = db
      .prepare("PRAGMA table_info(admin_settings)")
      .all()
      .map((row) => row.name);
    for (const col of [
      "reset_email",
      "resend_from_email",
      "resend_app_url",
      "resend_api_key_enc",
      "resend_api_key_hint",
      "email_reset_enabled",
    ]) {
      assert.ok(adminSettingsColumns.includes(col), `admin_settings should have ${col}`);
    }

    const resetColumns = db
      .prepare("PRAGMA table_info(admin_password_resets)")
      .all()
      .map((row) => row.name);
    for (const col of ["id", "token_hash", "expires_at", "used_at", "created_at"]) {
      assert.ok(resetColumns.includes(col), `admin_password_resets should have ${col}`);
    }

    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM site_profile").get().c, 1);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM projects").get().c, 7);
    const seededCovers = db
      .prepare("SELECT slug, cover_image_url FROM projects ORDER BY sort_order")
      .all()
      .map((row) => ({ slug: row.slug, cover_image_url: row.cover_image_url }));
    for (const row of seededCovers) {
      assert.match(
        row.cover_image_url,
        /^https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/f_auto,q_auto\/porto-cover-[a-z0-9-]+\.mp4$/,
      );
    }
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM skills").get().c, 4);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM timeline_items").get().c, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM tools").get().c, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM messages").get().c, 0);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM analytics_events").get().c, 0);
  } finally {
    db.close();
  }
});

test("sanitizeSectionOrder drops legacy tools section and sanitizeUrlList preserves Cloudinary commas", () => {
  assert.ok(!DEFAULT_SECTION_ORDER.includes("tools"));
  assert.deepEqual(
    sanitizeSectionOrder(["projects", "tools", "skills", "about", "featured", "process", "contact"]),
    ["projects", "skills", "about", "featured", "process", "contact"],
  );
  assert.deepEqual(
    sanitizeSectionOrder('["tools","contact"]'),
    ["contact", "skills", "featured", "projects", "process", "about"],
  );

  assert.deepEqual(
    sanitizeUrlList(
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/shot1.png, /images/shot2.png, javascript:alert(1), , #",
    ),
    [
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/shot1.png",
      "/images/shot2.png",
    ],
  );
  assert.deepEqual(
    sanitizeUrlList([
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/a.png",
      "",
      "//evil.com/x.png",
      "data:text/html,hi",
      "/images/b.png",
    ]),
    [
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/a.png",
      "/images/b.png",
    ],
  );
});

test("sanitizeUrl rejects protocol-relative URLs and validates Wave 2 project helpers", () => {
  assert.equal(sanitizeUrl("//evil.com"), "");
  assert.equal(sanitizeUrl("//evil.com/steal.png"), "");
  assert.equal(sanitizeUrl("///evil.com"), "");
  assert.equal(sanitizeUrl("/images/ok.png"), "/images/ok.png");
  assert.equal(sanitizeUrl("https://example.com/demo"), "https://example.com/demo");
  assert.equal(sanitizeUrl("javascript:alert(1)"), "");

  assert.equal(sanitizeDevelopmentStage("completed"), "completed");
  assert.equal(sanitizeDevelopmentStage("in_development"), "in_development");
  assert.equal(sanitizeDevelopmentStage("prototype"), "prototype");
  assert.equal(sanitizeDevelopmentStage("unknown"), "completed");
  assert.equal(sanitizeDevelopmentStage(undefined), "completed");

  assert.equal(sanitizePosterOffsetSeconds(""), null);
  assert.equal(sanitizePosterOffsetSeconds(null), null);
  assert.equal(sanitizePosterOffsetSeconds(0), 0);
  assert.equal(sanitizePosterOffsetSeconds("32"), 32);
  assert.equal(sanitizePosterOffsetSeconds(600), 600);
  assert.equal(sanitizePosterOffsetSeconds(-1), null);
  assert.equal(sanitizePosterOffsetSeconds(601), null);
  assert.equal(sanitizePosterOffsetSeconds(12.5), null);
  assert.equal(sanitizePosterOffsetSeconds("abc"), null);

  assert.equal(isValidOptionalPosterOffset(""), true);
  assert.equal(isValidOptionalPosterOffset(null), true);
  assert.equal(isValidOptionalPosterOffset(32), true);
  assert.equal(isValidOptionalPosterOffset(-1), false);
  assert.equal(isValidOptionalPosterOffset(601), false);
  assert.equal(isValidOptionalPosterOffset("12.3"), false);

  const stripped = stripPartnerFromTranslationsInput({
    en: { description: "EN desc", partnerName: "Old Partner" },
    id: { description: "ID desc", partnerName: "Mitra Lama" },
  });
  assert.deepEqual(stripped, {
    en: { description: "EN desc", partnerName: "" },
    id: { description: "ID desc", partnerName: "" },
  });
});
