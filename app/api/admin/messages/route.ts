import { desc } from "drizzle-orm";
import { getDb } from "../../../../db";
import * as schema from "../../../../db/schema";
import { requireAdminApi } from "../../../../lib/auth";
import { d1ErrorResponse } from "../../../../lib/admin-validation";

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.messages)
      .orderBy(desc(schema.messages.createdAt), desc(schema.messages.id))
      .limit(200);
    const unreadCount = rows.filter((row) => !row.isRead).length;
    return Response.json({ messages: rows, unreadCount });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
