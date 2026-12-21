import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

test("D1 migration and idempotent seed SQL apply cleanly on SQLite", async () => {
  const [hostingRaw, migrationSql, contextMigrationSql, timelineMigrationSql, sectionOrderMigrationSql, adminSettingsMigrationSql, seedSql] = await Promise.all([
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0000_wakeful_jackal.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0001_lively_firelord.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0002_solid_bloodstorm.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0003_fancy_gambit.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0004_hard_carlie_cooper.sql", import.meta.url), "utf8"),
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

    // Apply seed twice to prove idempotency.
    db.exec(seedSql);
    db.exec(seedSql);

    const projectColumns = db
      .prepare("PRAGMA table_info(projects)")
      .all()
      .map((row) => row.name);
    assert.ok(projectColumns.includes("project_context"));
    assert.ok(projectColumns.includes("partner_name"));
    assert.ok(projectColumns.includes("partner_url"));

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
      "admin_settings",
      "analytics_events",
      "messages",
      "projects",
      "site_profile",
      "skills",
      "timeline_items",
      "tools",
    ]);

    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM site_profile").get().c, 1);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM projects").get().c, 7);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM skills").get().c, 4);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM timeline_items").get().c, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM tools").get().c, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM messages").get().c, 0);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM analytics_events").get().c, 0);
  } finally {
    db.close();
  }
});
