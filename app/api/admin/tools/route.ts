import { asc } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { requireAdminApi } from "../../../../lib/auth";
import {
  d1ErrorResponse,
  sanitizeString,
  sanitizeStringList,
  sanitizeTargetCard,
} from "../../../../lib/admin-validation";
import {
  mergeToolGroupTranslationsJson,
  parseToolGroupTargetCard,
  parseTranslationsJson,
  type ToolGroupTranslationFields,
} from "../../../../lib/i18n-content";

function serializeToolRow(row: schema.ToolRow) {
  return {
    id: row.id,
    label: row.groupLabel,
    items: JSON.parse(row.itemsJson) as string[],
    targetCard: parseToolGroupTargetCard(row.translationsJson) ?? "",
    translations: parseTranslationsJson<ToolGroupTranslationFields>(row.translationsJson),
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
      .from(schema.tools)
      .orderBy(asc(schema.tools.sortOrder), asc(schema.tools.id));
    return Response.json({
      toolGroups: rows.map(serializeToolRow),
    });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let body: { toolGroups?: unknown };
  try {
    body = (await request.json()) as { toolGroups?: unknown };
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  if (!Array.isArray(body.toolGroups)) {
    return Response.json({ error: "Field toolGroups harus berupa array." }, { status: 400 });
  }

  try {
    const db = getDb();
    const existingRows = await db
      .select()
      .from(schema.tools)
      .orderBy(asc(schema.tools.sortOrder), asc(schema.tools.id));
    const existingById = new Map(
      existingRows.map((row) => [row.id, row.translationsJson]),
    );
    const existingByLabel = new Map(
      existingRows.map((row) => [row.groupLabel.trim().toLowerCase(), row.translationsJson]),
    );

    const normalized = body.toolGroups
      .map((raw, index) => {
        const item = (raw ?? {}) as Record<string, unknown>;
        const groupLabel = sanitizeString(item.label, 80);
        if (!groupLabel) return null;
        const rowId = typeof item.id === "number" && Number.isInteger(item.id) ? item.id : null;
        const existingTranslations =
          (rowId !== null ? existingById.get(rowId) : undefined) ??
          existingByLabel.get(groupLabel.toLowerCase()) ??
          null;
        const hasIncoming = "translations" in item || "translationsJson" in item;
        const incoming = "translations" in item ? item.translations : item.translationsJson;
        const hasTargetCard = "targetCard" in item;
        const incomingTarget = hasTargetCard ? sanitizeTargetCard(item.targetCard) : undefined;
        return {
          groupLabel,
          itemsJson: JSON.stringify(sanitizeStringList(item.items, 30)),
          translationsJson: mergeToolGroupTranslationsJson(
            existingTranslations,
            hasIncoming ? incoming : undefined,
            incomingTarget,
            80,
          ),
          sortOrder: index,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (normalized.length > 0) {
      await db.batch([
        db.delete(schema.tools),
        ...normalized.map((row) => db.insert(schema.tools).values(row)),
      ]);
    } else {
      await db.delete(schema.tools);
    }
    const rows = await db
      .select()
      .from(schema.tools)
      .orderBy(asc(schema.tools.sortOrder), asc(schema.tools.id));
    return Response.json({
      toolGroups: rows.map(serializeToolRow),
    });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
