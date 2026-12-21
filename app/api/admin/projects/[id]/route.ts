import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../../db";
import * as schema from "../../../../../db/schema";
import { requireAdminApi } from "../../../../../lib/auth";
import {
  VALID_CATEGORIES,
  VALID_STATUSES,
  VALID_VISUALS,
  d1ErrorResponse,
  sanitizeProjectContext,
  sanitizeString,
  sanitizeStringList,
  sanitizeUrl,
  slugify,
} from "../../../../../lib/admin-validation";
import { mapProjectRow } from "../../../../../lib/portfolio-repository";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseProjectId(raw: string): number | null {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const { id: rawId } = await context.params;
  const id = parseProjectId(rawId);
  if (!id) return Response.json({ error: "ID tidak valid." }, { status: 400 });

  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id))
      .limit(1);
    if (!row) return Response.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    return Response.json({ project: mapProjectRow(row) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const { id: rawId } = await context.params;
  const id = parseProjectId(rawId);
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

  if ("title" in body) {
    const title = sanitizeString(body.title, 120);
    if (!title) return Response.json({ error: "Judul tidak boleh kosong." }, { status: 400 });
    updates.title = title;
  }
  if ("slug" in body) {
    const slug = slugify(sanitizeString(body.slug, 100));
    if (!slug) return Response.json({ error: "Slug tidak valid." }, { status: 400 });
    updates.slug = slug;
  }
  if ("description" in body) {
    const description = sanitizeString(body.description, 1000);
    if (!description) {
      return Response.json({ error: "Deskripsi tidak boleh kosong." }, { status: 400 });
    }
    updates.description = description;
  }
  if ("category" in body && VALID_CATEGORIES.includes(body.category as (typeof VALID_CATEGORIES)[number])) {
    updates.category = body.category;
  }
  if ("visual" in body && VALID_VISUALS.includes(body.visual as (typeof VALID_VISUALS)[number])) {
    updates.visual = body.visual;
  }
  if ("status" in body && VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])) {
    updates.status = body.status;
  }
  if ("year" in body) updates.year = sanitizeString(body.year, 12);
  if ("technologies" in body) updates.technologiesJson = JSON.stringify(sanitizeStringList(body.technologies));
  if ("repositoryUrl" in body) updates.repositoryUrl = sanitizeUrl(body.repositoryUrl);
  if ("liveDemoUrl" in body) updates.liveDemoUrl = sanitizeUrl(body.liveDemoUrl);
  if ("coverImageUrl" in body) updates.coverImageUrl = sanitizeUrl(body.coverImageUrl) || null;
  if ("caseStudyRole" in body) updates.caseStudyRole = sanitizeString(body.caseStudyRole, 120);
  if ("caseStudyChallenge" in body) updates.caseStudyChallenge = sanitizeString(body.caseStudyChallenge, 2000);
  if ("caseStudySolution" in body) updates.caseStudySolution = sanitizeString(body.caseStudySolution, 2000);
  if ("projectContext" in body) updates.projectContext = sanitizeProjectContext(body.projectContext);
  if ("partnerName" in body) updates.partnerName = sanitizeString(body.partnerName, 120);
  if ("partnerUrl" in body) updates.partnerUrl = sanitizeUrl(body.partnerUrl);
  if ("gallery" in body) updates.galleryJson = JSON.stringify(sanitizeStringList(body.gallery, 12));
  if ("featured" in body) updates.featured = Boolean(body.featured);
  if ("sortOrder" in body && Number.isFinite(Number(body.sortOrder))) {
    updates.sortOrder = Number(body.sortOrder);
  }

  try {
    const db = getDb();
    const [updated] = await db
      .update(schema.projects)
      .set(updates)
      .where(eq(schema.projects.id, id))
      .returning();
    if (!updated) return Response.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    return Response.json({ project: mapProjectRow(updated) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const { id: rawId } = await context.params;
  const id = parseProjectId(rawId);
  if (!id) return Response.json({ error: "ID tidak valid." }, { status: 400 });

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(schema.projects)
      .where(eq(schema.projects.id, id))
      .returning({ id: schema.projects.id });
    if (!deleted) return Response.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    return Response.json({ ok: true, id: deleted.id });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
