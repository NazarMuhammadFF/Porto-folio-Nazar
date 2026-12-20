export const ALLOWED_EVENT_TYPES = [
  "page_view",
  "project_click",
  "cv_download",
  "contact_click",
] as const;

export type AnalyticsEventType = (typeof ALLOWED_EVENT_TYPES)[number];

export type AnalyticsInput = {
  eventType: AnalyticsEventType;
  path: string;
  target: string;
  referrer: string;
};

export type AnalyticsRowLike = {
  eventType: string;
  path: string;
  target: string;
  createdAt: string;
};

export type AnalyticsSummary = {
  source: "d1" | "fallback";
  totalPageViews: number;
  last7DaysViews: number;
  totalProjectClicks: number;
  totalCvDownloads: number;
  totalContactClicks: number;
  topProjects: Array<{ target: string; clicks: number }>;
  topContacts: Array<{ target: string; clicks: number }>;
  recentEvents: Array<{
    eventType: string;
    path: string;
    target: string;
    createdAt: string;
  }>;
};

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function sanitizeAnalyticsPayload(raw: unknown): AnalyticsInput | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const eventType = data.eventType;
  if (
    typeof eventType !== "string" ||
    !ALLOWED_EVENT_TYPES.includes(eventType as AnalyticsEventType)
  ) {
    return null;
  }

  const rawPath = cleanText(data.path, 200) || "/";
  const path = rawPath.startsWith("/") ? rawPath : "/";
  const target = cleanText(data.target, 120);

  let referrer = "";
  const rawReferrer = cleanText(data.referrer, 300);
  if (rawReferrer) {
    try {
      const parsed = new URL(rawReferrer);
      referrer = `${parsed.origin}${parsed.pathname}`.slice(0, 200);
    } catch {
      referrer = "";
    }
  }

  return {
    eventType: eventType as AnalyticsEventType,
    path,
    target,
    referrer,
  };
}

export function summarizeAnalyticsRows(
  rows: AnalyticsRowLike[],
  source: "d1" | "fallback",
  nowMs = Date.now(),
): AnalyticsSummary {
  const sevenDaysAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
  let totalPageViews = 0;
  let last7DaysViews = 0;
  let totalProjectClicks = 0;
  let totalCvDownloads = 0;
  let totalContactClicks = 0;

  const projectCounts = new Map<string, number>();
  const contactCounts = new Map<string, number>();

  for (const row of rows) {
    if (row.eventType === "page_view") {
      totalPageViews += 1;
      const timestamp = Date.parse(row.createdAt.replace(" ", "T") + (row.createdAt.endsWith("Z") ? "" : "Z"));
      if (Number.isFinite(timestamp) && timestamp >= sevenDaysAgo) {
        last7DaysViews += 1;
      }
    } else if (row.eventType === "project_click") {
      totalProjectClicks += 1;
      const key = row.target || "unknown";
      projectCounts.set(key, (projectCounts.get(key) ?? 0) + 1);
    } else if (row.eventType === "cv_download") {
      totalCvDownloads += 1;
    } else if (row.eventType === "contact_click") {
      totalContactClicks += 1;
      const key = row.target || "unknown";
      contactCounts.set(key, (contactCounts.get(key) ?? 0) + 1);
    }
  }

  const topProjects = [...projectCounts.entries()]
    .map(([target, clicks]) => ({ target, clicks }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 8);

  const topContacts = [...contactCounts.entries()]
    .map(([target, clicks]) => ({ target, clicks }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 6);

  return {
    source,
    totalPageViews,
    last7DaysViews,
    totalProjectClicks,
    totalCvDownloads,
    totalContactClicks,
    topProjects,
    topContacts,
    recentEvents: rows.slice(0, 15).map((row) => ({
      eventType: row.eventType,
      path: row.path,
      target: row.target,
      createdAt: row.createdAt,
    })),
  };
}
