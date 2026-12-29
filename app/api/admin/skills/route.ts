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
import {
  mergeTranslationsJson,
  parseTranslationsJson,
  type SkillTranslationFields,
} from "../../../../lib/i18n-content";

const SKILL_TRANSLATION_KEYS: readonly SkillTranslationFields[] = [
  "title",
  "description",
];

function serializeSkillRow(row: schema.SkillRow) {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    description: row.description,
    technologies: JSON.parse(row.technologiesJson) as string[],
    accent: row.accent,
    translations: parseTranslationsJson<SkillTranslationFields>(row.translationsJson),
    sortOrder: row.sortOrder,
  };
}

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
      skills: rows.map(serializeSkillRow),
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

  try {
    const db = getDb();
    const existingRows = await db
      .select()
      .from(schema.skills)
      .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.id));
    const existingByNumber = new Map(
      existingRows.map((row) => [row.number.trim(), row.translationsJson]),
    );
    const existingByTitle = new Map(
      existingRows.map((row) => [row.title.trim().toLowerCase(), row.translationsJson]),
    );

    const normalized = body.skills
      .map((raw, index) => {
        const item = (raw ?? {}) as Record<string, unknown>;
        const title = sanitizeString(item.title, 80);
        if (!title) return null;
        const number = sanitizeString(item.number, 8) || String(index + 1).padStart(2, "0");
        const existingTranslations =
          existingByNumber.get(number) ??
          existingByTitle.get(title.toLowerCase()) ??
          null;
        const hasIncoming = "translations" in item || "translationsJson" in item;
        const incoming = "translations" in item ? item.translations : item.translationsJson;
        return {
          number,
          title,
          description: sanitizeString(item.description, 400),
          technologiesJson: JSON.stringify(sanitizeStringList(item.technologies, 16)),
          accent: VALID_ACCENTS.includes(item.accent as (typeof VALID_ACCENTS)[number])
            ? (item.accent as string)
            : VALID_ACCENTS[index % VALID_ACCENTS.length],
          translationsJson: hasIncoming
            ? mergeTranslationsJson(existingTranslations, incoming, SKILL_TRANSLATION_KEYS, 400)
            : existingTranslations,
          sortOrder: index,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (normalized.length > 0) {
      await db.batch([
        db.delete(schema.skills),
        ...normalized.map((row) => db.insert(schema.skills).values(row)),
      ]);
    } else {
      await db.delete(schema.skills);
    }
    const rows = await db
      .select()
      .from(schema.skills)
      .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.id));
    return Response.json({
      skills: rows.map(serializeSkillRow),
    });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
