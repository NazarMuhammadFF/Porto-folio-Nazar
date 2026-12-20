import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

test("D1 migration and idempotent seed SQL apply cleanly on SQLite", async () => {
  const [hostingRaw, migrationSql, seedSql] = await Promise.all([
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0000_wakeful_jackal.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/seed.sql", import.meta.url), "utf8"),
  ]);

  const hosting = JSON.parse(hostingRaw);
  assert.equal(hosting.d1, "DB");
  assert.ok(hosting.r2 === null || hosting.r2 === "MEDIA");

  const db = new DatabaseSync(":memory:");
  try {
    const statements = migrationSql
      .split("--> statement-breakpoint")
      .map((part) => part.trim())
      .filter(Boolean);

    for (const stmt of statements) {
      db.exec(stmt);
    }

    // Apply seed twice to prove idempotency.
    db.exec(seedSql);
    db.exec(seedSql);

    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
      .map((row) => row.name);

    assert.deepEqual(tables, [
      "analytics_events",
      "messages",
      "projects",
      "site_profile",
      "skills",
      "tools",
    ]);

    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM site_profile").get().c, 1);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM projects").get().c, 4);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM skills").get().c, 4);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM tools").get().c, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM messages").get().c, 0);
    assert.equal(db.prepare("SELECT COUNT(*) AS c FROM analytics_events").get().c, 0);
  } finally {
    db.close();
  }
});
