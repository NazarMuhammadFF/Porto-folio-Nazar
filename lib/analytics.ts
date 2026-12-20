import { desc } from "drizzle-orm";
import { getOptionalDb } from "../db";
import * as schema from "../db/schema";
import { summarizeAnalyticsRows, type AnalyticsSummary } from "./analytics-shared";

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const db = getOptionalDb();
  if (!db) {
    return summarizeAnalyticsRows([], "fallback");
  }

  try {
    const rows = await db
      .select({
        eventType: schema.analyticsEvents.eventType,
        path: schema.analyticsEvents.path,
        target: schema.analyticsEvents.target,
        createdAt: schema.analyticsEvents.createdAt,
      })
      .from(schema.analyticsEvents)
      .orderBy(desc(schema.analyticsEvents.createdAt), desc(schema.analyticsEvents.id))
      .limit(1000);

    return summarizeAnalyticsRows(rows, "d1");
  } catch {
    return summarizeAnalyticsRows([], "fallback");
  }
}
