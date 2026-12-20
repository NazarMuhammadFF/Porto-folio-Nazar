import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../../db";
import * as schema from "../../../../../db/schema";
import { requireAdminApi } from "../../../../../lib/auth";
import { d1ErrorResponse } from "../../../../../lib/admin-validation";

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  try {
    const db = getDb();
    const updated = await db
      .update(schema.projects)
      .set({ status: "published", updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(schema.projects.status, "draft"))
      .returning({ id: schema.projects.id });

    return Response.json({ ok: true, publishedCount: updated.length });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
