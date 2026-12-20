import { asc } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { requireAdminApi } from "../../../../lib/auth";
import {
  VALID_ACCENTS,
  d1ErrorResponse,
  sanitizeString,
  sanitizeStringList,
} from "../../../../lib/admin-validation";

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.skills)
      .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.id));
    return Response.json({
      skills: rows.map((row) => ({
        id: row.id,
        number: row.number,
        title: row.title,
        description: row.description,
        technologies: JSON.parse(row.technologiesJson) as string[],
        accent: row.accent,
        sortOrder: row.sortOrder,
      })),
    });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let body: { skills?: unknown };
  try {
    body = (await request.json()) as { skills?: unknown };
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  if (!Array.isArray(body.skills)) {
    return Response.json({ error: "Field skills harus berupa array." }, { status: 400 });
  }

  const normalized = body.skills
    .map((raw, index) => {
      const item = (raw ?? {}) as Record<string, unknown>;
      const title = sanitizeString(item.title, 80);
      if (!title) return null;
      return {
        number: sanitizeString(item.number, 8) || String(index + 1).padStart(2, "0"),
        title,
        description: sanitizeString(item.description, 400),
        technologiesJson: JSON.stringify(sanitizeStringList(item.technologies, 16)),
        accent: VALID_ACCENTS.includes(item.accent as (typeof VALID_ACCENTS)[number])
          ? (item.accent as string)
          : VALID_ACCENTS[index % VALID_ACCENTS.length],
        sortOrder: index,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  try {
    const db = getDb();
    await db.delete(schema.skills);
    if (normalized.length > 0) {
      await db.insert(schema.skills).values(normalized);
    }
    const rows = await db
      .select()
      .from(schema.skills)
      .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.id));
    return Response.json({
      skills: rows.map((row) => ({
        id: row.id,
        number: row.number,
        title: row.title,
        description: row.description,
        technologies: JSON.parse(row.technologiesJson) as string[],
        accent: row.accent,
        sortOrder: row.sortOrder,
      })),
    });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
