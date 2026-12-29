import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { defaultSiteProfile } from "../../../../db/seed-data";
import { requireAdminApi } from "../../../../lib/auth";
import {
  d1ErrorResponse,
  sanitizeSectionOrder,
  sanitizeString,
  sanitizeStringList,
  sanitizeUrl,
} from "../../../../lib/admin-validation";
import {
  mergeTranslationsJson,
  parseTranslationsJson,
  type SiteProfileTranslationFields,
} from "../../../../lib/i18n-content";

const PROFILE_TRANSLATION_KEYS: readonly SiteProfileTranslationFields[] = [
  "heroGreeting",
  "heroHeadline",
  "heroHighlight",
  "heroDescription",
  "aboutText",
  "statuses",
];

function mapProfileRow(row?: schema.SiteProfileRow) {
  if (!row) return defaultSiteProfile;
  let statuses: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.statusesJson);
    statuses = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    statuses = [...defaultSiteProfile.statuses];
  }
  return {
    displayName: row.displayName,
    fullName: row.fullName,
    heroGreeting: row.heroGreeting,
    heroHeadline: row.heroHeadline,
    heroHighlight: row.heroHighlight,
    heroDescription: row.heroDescription,
    aboutText: row.aboutText,
    locationLabel: row.locationLabel,
    statuses,
    sectionOrder: sanitizeSectionOrder(row.sectionOrderJson),
    translations: parseTranslationsJson<SiteProfileTranslationFields>(row.translationsJson),
    email: row.email,
    phone: row.phone,
    whatsappUrl: row.whatsappUrl,
    githubUrl: row.githubUrl,
    linkedinUrl: row.linkedinUrl,
    cvUrl: row.cvUrl,
    avatarUrl: row.avatarUrl ?? null,
  };
}

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.siteProfile)
      .where(eq(schema.siteProfile.id, 1))
      .limit(1);
    return Response.json({ profile: mapProfileRow(row) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const hasSectionOrder = "sectionOrder" in body;
  const nextSectionOrderJson = hasSectionOrder
    ? JSON.stringify(sanitizeSectionOrder(body.sectionOrder))
    : undefined;
  const hasTranslations = "translations" in body || "translationsJson" in body;

  const values = {
    id: 1,
    displayName: sanitizeString(body.displayName, 80) || defaultSiteProfile.displayName,
    fullName: sanitizeString(body.fullName, 140) || defaultSiteProfile.fullName,
    heroGreeting: sanitizeString(body.heroGreeting, 120) || defaultSiteProfile.heroGreeting,
    heroHeadline: sanitizeString(body.heroHeadline, 180) || defaultSiteProfile.heroHeadline,
    heroHighlight: sanitizeString(body.heroHighlight, 180) || defaultSiteProfile.heroHighlight,
    heroDescription: sanitizeString(body.heroDescription, 1000) || defaultSiteProfile.heroDescription,
    aboutText: sanitizeString(body.aboutText, 2000) || defaultSiteProfile.aboutText,
    locationLabel: sanitizeString(body.locationLabel, 120) || defaultSiteProfile.locationLabel,
    statusesJson: JSON.stringify(sanitizeStringList(body.statuses, 10)),
    sectionOrderJson: nextSectionOrderJson ?? JSON.stringify(defaultSiteProfile.sectionOrder),
    translationsJson: defaultSiteProfile.translationsJson,
    email: sanitizeString(body.email, 160),
    phone: sanitizeString(body.phone, 60),
    whatsappUrl: sanitizeUrl(body.whatsappUrl),
    githubUrl: sanitizeUrl(body.githubUrl),
    linkedinUrl: sanitizeUrl(body.linkedinUrl),
    cvUrl: sanitizeUrl(body.cvUrl),
    avatarUrl: sanitizeUrl(body.avatarUrl) || null,
    updatedAt: sql`CURRENT_TIMESTAMP`,
  };

  try {
    const db = getDb();
    let nextTranslationsJson: string | null | undefined;
    if (hasTranslations) {
      const [existing] = await db
        .select({ translationsJson: schema.siteProfile.translationsJson })
        .from(schema.siteProfile)
        .where(eq(schema.siteProfile.id, 1))
        .limit(1);
      nextTranslationsJson = mergeTranslationsJson(
        existing?.translationsJson ?? null,
        "translations" in body ? body.translations : body.translationsJson,
        PROFILE_TRANSLATION_KEYS,
      );
      values.translationsJson = nextTranslationsJson ?? "";
    }

    const updateSet: Record<string, unknown> = {
      displayName: values.displayName,
      fullName: values.fullName,
      heroGreeting: values.heroGreeting,
      heroHeadline: values.heroHeadline,
      heroHighlight: values.heroHighlight,
      heroDescription: values.heroDescription,
      aboutText: values.aboutText,
      locationLabel: values.locationLabel,
      statusesJson: values.statusesJson,
      email: values.email,
      phone: values.phone,
      whatsappUrl: values.whatsappUrl,
      githubUrl: values.githubUrl,
      linkedinUrl: values.linkedinUrl,
      cvUrl: values.cvUrl,
      avatarUrl: values.avatarUrl,
      updatedAt: sql`CURRENT_TIMESTAMP`,
    };
    if (nextSectionOrderJson !== undefined) {
      updateSet.sectionOrderJson = nextSectionOrderJson;
    }
    if (hasTranslations) {
      updateSet.translationsJson = nextTranslationsJson ?? null;
    }

    const [saved] = await db
      .insert(schema.siteProfile)
      .values({
        ...values,
        translationsJson: hasTranslations
          ? (nextTranslationsJson ?? null)
          : defaultSiteProfile.translationsJson,
      })
      .onConflictDoUpdate({
        target: schema.siteProfile.id,
        set: updateSet,
      })
      .returning();

    return Response.json({ profile: mapProfileRow(saved) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const sectionOrder = sanitizeSectionOrder(body.sectionOrder);
  const sectionOrderJson = JSON.stringify(sectionOrder);

  try {
    const db = getDb();
    const [saved] = await db
      .insert(schema.siteProfile)
      .values({
        id: 1,
        displayName: defaultSiteProfile.displayName,
        fullName: defaultSiteProfile.fullName,
        heroGreeting: defaultSiteProfile.heroGreeting,
        heroHeadline: defaultSiteProfile.heroHeadline,
        heroHighlight: defaultSiteProfile.heroHighlight,
        heroDescription: defaultSiteProfile.heroDescription,
        aboutText: defaultSiteProfile.aboutText,
        locationLabel: defaultSiteProfile.locationLabel,
        statusesJson: JSON.stringify(defaultSiteProfile.statuses),
        sectionOrderJson,
        translationsJson: defaultSiteProfile.translationsJson,
        email: defaultSiteProfile.email,
        phone: defaultSiteProfile.phone,
        whatsappUrl: defaultSiteProfile.whatsappUrl,
        githubUrl: defaultSiteProfile.githubUrl,
        linkedinUrl: defaultSiteProfile.linkedinUrl,
        cvUrl: defaultSiteProfile.cvUrl,
        avatarUrl: defaultSiteProfile.avatarUrl,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .onConflictDoUpdate({
        target: schema.siteProfile.id,
        set: {
          sectionOrderJson,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      })
      .returning();

    return Response.json({ profile: mapProfileRow(saved) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
