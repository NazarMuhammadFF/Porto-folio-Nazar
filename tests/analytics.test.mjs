import assert from "node:assert/strict";
import test from "node:test";
import {
  sanitizeAnalyticsPayload,
  summarizeAnalyticsRows,
} from "../lib/analytics-shared.ts";

test("validates and sanitizes analytics payloads without PII", () => {
  assert.equal(sanitizeAnalyticsPayload(null), null);
  assert.equal(sanitizeAnalyticsPayload({ eventType: "invalid" }), null);

  const event = sanitizeAnalyticsPayload({
    eventType: "project_click",
    path: "not-relative",
    target: "farm-beware",
    referrer: "https://example.com/some/page?token=secret",
  });
  assert.deepEqual(event, {
    eventType: "project_click",
    path: "/",
    target: "farm-beware",
    referrer: "https://example.com/some/page",
  });
});

test("aggregates page views, 7-day views, project clicks, CV downloads, and contacts", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  const summary = summarizeAnalyticsRows(
    [
      { eventType: "page_view", path: "/", target: "", createdAt: "2026-12-19 10:00:00" },
      { eventType: "page_view", path: "/", target: "", createdAt: "2026-12-01 10:00:00" },
      { eventType: "project_click", path: "/", target: "farm-beware", createdAt: "2026-12-19 10:01:00" },
      { eventType: "project_click", path: "/", target: "farm-beware", createdAt: "2026-12-19 10:02:00" },
      { eventType: "project_click", path: "/", target: "context-workbench", createdAt: "2026-12-19 10:03:00" },
      { eventType: "cv_download", path: "/", target: "hero_cv", createdAt: "2026-12-19 10:04:00" },
      { eventType: "contact_click", path: "/", target: "whatsapp", createdAt: "2026-12-19 10:05:00" },
    ],
    "d1",
    now,
  );

  assert.equal(summary.totalPageViews, 2);
  assert.equal(summary.last7DaysViews, 1);
  assert.equal(summary.totalProjectClicks, 3);
  assert.equal(summary.totalCvDownloads, 1);
  assert.equal(summary.totalContactClicks, 1);
  assert.deepEqual(summary.topProjects[0], { target: "farm-beware", clicks: 2 });
  assert.deepEqual(summary.topContacts[0], { target: "whatsapp", clicks: 1 });
});
