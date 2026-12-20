import { asc } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { requireAdminApi } from "../../../../lib/auth";
import {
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
      .from(schema.tools)
      .orderBy(asc(schema.tools.sortOrder), asc(schema.tools.id));
    return Response.json({
      toolGroups: rows.map((row) => ({
        id: row.id,
        label: row.groupLabel,
        items: JSON.parse(row.itemsJson) as string[],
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

  let body: { toolGroups?: unknown };
  try {
    body = (await request.json()) as { toolGroups?: unknown };
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  if (!Array.isArray(body.toolGroups)) {
    return Response.json({ error: "Field toolGroups harus berupa array." }, { status: 400 });
  }

  const normalized = body.toolGroups
    .map((raw, index) => {
      const item = (raw ?? {}) as Record<string, unknown>;
      const groupLabel = sanitizeString(item.label, 80);
      if (!groupLabel) return null;
      return {
        groupLabel,
        itemsJson: JSON.stringify(sanitizeStringList(item.items, 30)),
        sortOrder: index,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  try {
    const db = getDb();
    await db.delete(schema.tools);
    if (normalized.length > 0) {
      await db.insert(schema.tools).values(normalized);
    }
    const rows = await db
      .select()
      .from(schema.tools)
      .orderBy(asc(schema.tools.sortOrder), asc(schema.tools.id));
    return Response.json({
      toolGroups: rows.map((row) => ({
        id: row.id,
        label: row.groupLabel,
        items: JSON.parse(row.itemsJson) as string[],
        sortOrder: row.sortOrder,
      })),
    });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
