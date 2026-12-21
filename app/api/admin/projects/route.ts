import { asc, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { requireAdminApi } from "../../../../lib/auth";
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
} from "../../../../lib/admin-validation";
import { mapProjectRow } from "../../../../lib/portfolio-repository";

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.projects)
      .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id));
    return Response.json({ projects: rows.map(mapProjectRow) });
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

  const title = sanitizeString(body.title, 120);
  const description = sanitizeString(body.description, 1000);
  if (!title || !description) {
    return Response.json({ error: "Judul dan deskripsi wajib diisi." }, { status: 400 });
  }

  const slug = slugify(sanitizeString(body.slug, 100) || title);
  if (!slug) {
    return Response.json({ error: "Slug tidak valid." }, { status: 400 });
  }

  const category = VALID_CATEGORIES.includes(body.category as (typeof VALID_CATEGORIES)[number])
    ? (body.category as string)
    : "Frontend";
  const visual = VALID_VISUALS.includes(body.visual as (typeof VALID_VISUALS)[number])
    ? (body.visual as string)
    : "interface";
  const status = VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])
    ? (body.status as string)
    : "draft";
  const year = sanitizeString(body.year, 12) || String(new Date().getFullYear());
  const sortOrder = Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0;
  const coverImageUrl = sanitizeUrl(body.coverImageUrl) || null;

  try {
    const db = getDb();
    const [inserted] = await db
      .insert(schema.projects)
      .values({
        slug,
        title,
        category,
        description,
        year,
        technologiesJson: JSON.stringify(sanitizeStringList(body.technologies)),
        repositoryUrl: sanitizeUrl(body.repositoryUrl),
        liveDemoUrl: sanitizeUrl(body.liveDemoUrl),
        coverImageUrl,
        visual,
        caseStudyRole: sanitizeString(body.caseStudyRole, 120),
        caseStudyChallenge: sanitizeString(body.caseStudyChallenge, 2000),
        caseStudySolution: sanitizeString(body.caseStudySolution, 2000),
        projectContext: sanitizeProjectContext(body.projectContext),
        partnerName: sanitizeString(body.partnerName, 120),
        partnerUrl: sanitizeUrl(body.partnerUrl),
        galleryJson: JSON.stringify(sanitizeStringList(body.gallery, 12)),
        featured: Boolean(body.featured),
        status,
        sortOrder,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .returning();

    return Response.json({ project: mapProjectRow(inserted) }, { status: 201 });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
