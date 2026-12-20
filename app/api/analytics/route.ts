import { getOptionalDb } from "../../../db";
import * as schema from "../../../db/schema";
import { sanitizeAnalyticsPayload } from "../../../lib/analytics-shared";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const event = sanitizeAnalyticsPayload(raw);
  if (!event) {
    return Response.json({ error: "Invalid analytics event" }, { status: 400 });
  }

  const db = getOptionalDb();
  if (!db) {
    return Response.json({ ok: true, stored: false }, { status: 202 });
  }

  try {
    await db.insert(schema.analyticsEvents).values({
      eventType: event.eventType,
      path: event.path,
      target: event.target,
      referrer: event.referrer,
    });
    return Response.json({ ok: true, stored: true }, { status: 201 });
  } catch {
    // Non-blocking: never fail visitor navigation if D1 isn't migrated yet.
    return Response.json({ ok: true, stored: false }, { status: 202 });
  }
}
