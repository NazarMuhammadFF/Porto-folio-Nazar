import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../../db";
import * as schema from "../../../../../db/schema";
import { requireAdminApi } from "../../../../../lib/auth";
import {
  d1ErrorResponse,
  sanitizeString,
  sanitizeTimelineKind,
  sanitizeUrl,
} from "../../../../../lib/admin-validation";
import {
  mergeTranslationsJson,
  type TimelineTranslationFields,
} from "../../../../../lib/i18n-content";
import { mapTimelineRow } from "../../../../../lib/portfolio-repository";

const TIMELINE_TRANSLATION_KEYS: readonly TimelineTranslationFields[] = [
  "title",
  "organization",
  "description",
];

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseItemId(raw: string): number | null {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const { id: rawId } = await context.params;
  const id = parseItemId(rawId);
  if (!id) return Response.json({ error: "ID tidak valid." }, { status: 400 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {
    updatedAt: sql`CURRENT_TIMESTAMP`,
  };

  if ("year" in body) {
    const year = sanitizeString(body.year, 12);
    if (!year) return Response.json({ error: "Tahun tidak boleh kosong." }, { status: 400 });
    updates.year = year;
  }
  if ("title" in body) {
    const title = sanitizeString(body.title, 140);
    if (!title) return Response.json({ error: "Judul tidak boleh kosong." }, { status: 400 });
    updates.title = title;
  }
  if ("kind" in body) updates.kind = sanitizeTimelineKind(body.kind);
  if ("organization" in body) updates.organization = sanitizeString(body.organization, 120);
  if ("description" in body) updates.description = sanitizeString(body.description, 500);
  if ("previewImageUrl" in body) updates.previewImageUrl = sanitizeUrl(body.previewImageUrl) || null;
  if ("linkUrl" in body) updates.linkUrl = sanitizeUrl(body.linkUrl);
  if ("sortOrder" in body && Number.isFinite(Number(body.sortOrder))) {
    updates.sortOrder = Number(body.sortOrder);
  }

  try {
    const db = getDb();
    if ("translations" in body || "translationsJson" in body) {
      const [existing] = await db
        .select({ translationsJson: schema.timelineItems.translationsJson })
        .from(schema.timelineItems)
        .where(eq(schema.timelineItems.id, id))
        .limit(1);
      if (!existing) {
        return Response.json({ error: "Item timeline tidak ditemukan." }, { status: 404 });
      }
      updates.translationsJson = mergeTranslationsJson(
        existing.translationsJson,
        "translations" in body ? body.translations : body.translationsJson,
        TIMELINE_TRANSLATION_KEYS,
        500,
      );
    }
    const [updated] = await db
      .update(schema.timelineItems)
      .set(updates)
      .where(eq(schema.timelineItems.id, id))
      .returning();
    if (!updated) return Response.json({ error: "Item timeline tidak ditemukan." }, { status: 404 });
    return Response.json({ item: mapTimelineRow(updated) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const { id: rawId } = await context.params;
  const id = parseItemId(rawId);
  if (!id) return Response.json({ error: "ID tidak valid." }, { status: 400 });

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(schema.timelineItems)
      .where(eq(schema.timelineItems.id, id))
      .returning({ id: schema.timelineItems.id });
    if (!deleted) return Response.json({ error: "Item timeline tidak ditemukan." }, { status: 404 });
    return Response.json({ ok: true, id: deleted.id });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
