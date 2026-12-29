import { asc, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { requireAdminApi } from "../../../../lib/auth";
import {
  d1ErrorResponse,
  sanitizeString,
  sanitizeTimelineKind,
  sanitizeUrl,
} from "../../../../lib/admin-validation";
import {
  serializeTranslationsJson,
  type TimelineTranslationFields,
} from "../../../../lib/i18n-content";
import { mapTimelineRow } from "../../../../lib/portfolio-repository";

const TIMELINE_TRANSLATION_KEYS: readonly TimelineTranslationFields[] = [
  "title",
  "organization",
  "description",
];

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.timelineItems)
      .orderBy(asc(schema.timelineItems.sortOrder), asc(schema.timelineItems.id));
    return Response.json({ items: rows.map(mapTimelineRow) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const title = sanitizeString(body.title, 140);
  const year = sanitizeString(body.year, 12);
  if (!title || !year) {
    return Response.json({ error: "Tahun dan judul wajib diisi." }, { status: 400 });
  }

  const sortOrder = Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0;

  try {
    const db = getDb();
    const [inserted] = await db
      .insert(schema.timelineItems)
      .values({
        year,
        kind: sanitizeTimelineKind(body.kind),
        title,
        organization: sanitizeString(body.organization, 120),
        description: sanitizeString(body.description, 500),
        previewImageUrl: sanitizeUrl(body.previewImageUrl) || null,
        linkUrl: sanitizeUrl(body.linkUrl),
        translationsJson: serializeTranslationsJson(
          body.translations ?? body.translationsJson,
          TIMELINE_TRANSLATION_KEYS,
          500,
        ),
        sortOrder,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .returning();

    return Response.json({ item: mapTimelineRow(inserted) }, { status: 201 });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
