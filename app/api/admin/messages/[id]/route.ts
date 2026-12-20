import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db";
import * as schema from "../../../../../db/schema";
import { requireAdminApi } from "../../../../../lib/auth";
import { d1ErrorResponse } from "../../../../../lib/admin-validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseMessageId(raw: string): number | null {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const { id: rawId } = await context.params;
  const id = parseMessageId(rawId);
  if (!id) return Response.json({ error: "ID pesan tidak valid." }, { status: 400 });

  let body: { isRead?: unknown };
  try {
    body = (await request.json()) as { isRead?: unknown };
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [updated] = await db
      .update(schema.messages)
      .set({ isRead: Boolean(body.isRead) })
      .where(eq(schema.messages.id, id))
      .returning();
    if (!updated) return Response.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
    return Response.json({ message: updated });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const { id: rawId } = await context.params;
  const id = parseMessageId(rawId);
  if (!id) return Response.json({ error: "ID pesan tidak valid." }, { status: 400 });

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(schema.messages)
      .where(eq(schema.messages.id, id))
      .returning({ id: schema.messages.id });
    if (!deleted) return Response.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
    return Response.json({ ok: true, id: deleted.id });
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
