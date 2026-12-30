import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { requireAdminApi } from "../../../../lib/auth";
import { hasPartnerContext } from "../../../../lib/i18n";
import {
  VALID_CATEGORIES,
  VALID_STATUSES,
  VALID_VISUALS,
  d1ErrorResponse,
  isValidOptionalPosterOffset,
  sanitizeDevelopmentStage,
  sanitizePosterOffsetSeconds,
  sanitizeProjectContext,
  sanitizeString,
  sanitizeStringList,
  sanitizeUrl,
  sanitizeUrlList,
  slugify,
  stripPartnerFromTranslationsInput,
} from "../../../../lib/admin-validation";
import { isBehanceEmbedLikeInput } from "../../../../lib/embeds";
import {
  serializeTranslationsJson,
  type ProjectTranslationFields,
} from "../../../../lib/i18n-content";
import { mapProjectRow } from "../../../../lib/portfolio-repository";

const PROJECT_TRANSLATION_KEYS: readonly ProjectTranslationFields[] = [
  "description",
  "caseStudyRole",
  "caseStudyChallenge",
  "caseStudySolution",
  "partnerName",
];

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
  const rawCoverImageUrl = typeof body.coverImageUrl === "string" ? body.coverImageUrl : "";
  if (isBehanceEmbedLikeInput(rawCoverImageUrl)) {
    return Response.json(
      {
        error:
          "Cover kartu harus berupa URL gambar atau video. Masukkan embed Behance di bagian Gallery / Behance Embed. (Card cover must be an image or video URL; add Behance embeds in Gallery / Behance Embed.)",
      },
      { status: 400 },
    );
  }
  const coverImageUrl = sanitizeUrl(body.coverImageUrl) || null;

  if (!isValidOptionalPosterOffset(body.posterOffsetSeconds)) {
    return Response.json(
      { error: "Detik poster video harus berupa angka bulat antara 0 sampai 600." },
      { status: 400 },
    );
  }
  const posterOffsetSeconds = sanitizePosterOffsetSeconds(body.posterOffsetSeconds);
  const developmentStage = sanitizeDevelopmentStage(body.developmentStage);
  const projectContext = sanitizeProjectContext(body.projectContext);
  const keepPartner = hasPartnerContext(projectContext);
  const rawTranslations = body.translations ?? body.translationsJson;
  const translationsJson = serializeTranslationsJson(
    keepPartner ? rawTranslations : stripPartnerFromTranslationsInput(rawTranslations),
    PROJECT_TRANSLATION_KEYS,
  );
  const featured = Boolean(body.featured);

  const values = {
    slug,
    title,
    category,
    description,
    year,
    technologiesJson: JSON.stringify(sanitizeStringList(body.technologies)),
    repositoryUrl: sanitizeUrl(body.repositoryUrl),
    liveDemoUrl: sanitizeUrl(body.liveDemoUrl),
    coverImageUrl,
    posterOffsetSeconds,
    visual,
    developmentStage,
    caseStudyRole: sanitizeString(body.caseStudyRole, 120),
    caseStudyChallenge: sanitizeString(body.caseStudyChallenge, 2000),
    caseStudySolution: sanitizeString(body.caseStudySolution, 2000),
    projectContext,
    partnerName: keepPartner ? sanitizeString(body.partnerName, 120) : "",
    partnerUrl: keepPartner ? sanitizeUrl(body.partnerUrl) : "",
    translationsJson,
    galleryJson: JSON.stringify(sanitizeUrlList(body.gallery, 12)),
    featured,
    status,
    sortOrder,
    updatedAt: sql`CURRENT_TIMESTAMP`,
  };

  try {
    const db = getDb();
    let inserted: schema.ProjectRow;
    if (featured) {
      const [, insertedRows] = await db.batch([
        db
          .update(schema.projects)
          .set({ featured: false, updatedAt: sql`CURRENT_TIMESTAMP` })
          .where(eq(schema.projects.featured, true)),
        db.insert(schema.projects).values(values).returning(),
      ]);
      inserted = insertedRows[0];
    } else {
      const rows = await db.insert(schema.projects).values(values).returning();
      inserted = rows[0];
    }

    return Response.json({ project: mapProjectRow(inserted) }, { status: 201 });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
