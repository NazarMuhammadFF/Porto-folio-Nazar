import { requireAdminSession } from "../../../lib/auth";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { isDraftPreviewActive } from "../../../lib/preview";
import { AdminNav } from "../../../components/admin/AdminNav";
import { TimelineManager } from "../../../components/admin/TimelineManager";

export const dynamic = "force-dynamic";

export default async function AdminTimelinePage() {
  await requireAdminSession("/admin/timeline");
  const [data, draftPreviewActive] = await Promise.all([
    getPortfolioData({ includeDrafts: true }),
    isDraftPreviewActive(),
  ]);

  return (
    <div className="admin-layout">
      <AdminNav draftPreviewActive={draftPreviewActive} />
      <main className="admin-main">
        <TimelineManager initialItems={data.timelineItems} source={data.source} />
      </main>
    </div>
  );
}
