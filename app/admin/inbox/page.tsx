import { desc } from "drizzle-orm";
import { getOptionalDb } from "../../../db";
import * as schema from "../../../db/schema";
import { requireAdminSession } from "../../../lib/auth";
import { isDraftPreviewActive } from "../../../lib/preview";
import { AdminNav } from "../../../components/admin/AdminNav";
import { InboxManager, type InboxMessage } from "../../../components/admin/InboxManager";

export const dynamic = "force-dynamic";

export default async function AdminInboxPage() {
  await requireAdminSession("/admin/inbox");

  let source: "d1" | "fallback" = "fallback";
  let messages: InboxMessage[] = [];
  const db = getOptionalDb();
  const draftPreviewActive = await isDraftPreviewActive();

  if (db) {
    try {
      const rows = await db
        .select()
        .from(schema.messages)
        .orderBy(desc(schema.messages.createdAt), desc(schema.messages.id))
        .limit(200);
      messages = rows;
      source = "d1";
    } catch {
      source = "fallback";
    }
  }

  return (
    <div className="admin-layout">
      <AdminNav draftPreviewActive={draftPreviewActive} />
      <main className="admin-main">
        <InboxManager initialMessages={messages} source={source} />
      </main>
    </div>
  );
}
