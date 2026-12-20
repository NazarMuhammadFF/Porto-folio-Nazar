import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { defaultSiteProfile } from "../../../../db/seed-data";
import { requireAdminApi } from "../../../../lib/auth";
import {
  d1ErrorResponse,
  sanitizeString,
  sanitizeStringList,
  sanitizeUrl,
} from "../../../../lib/admin-validation";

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
    const [saved] = await db
      .insert(schema.siteProfile)
      .values(values)
      .onConflictDoUpdate({
        target: schema.siteProfile.id,
        set: {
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
        },
      })
      .returning();

    return Response.json({ profile: mapProfileRow(saved) });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
