import { requireAdminSession } from "../../../lib/auth";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { AdminNav } from "../../../components/admin/AdminNav";
import { TimelineManager } from "../../../components/admin/TimelineManager";

export const dynamic = "force-dynamic";

export default async function AdminTimelinePage() {
  await requireAdminSession("/admin/timeline");
  const data = await getPortfolioData({ includeDrafts: true });

  return (
    <div className="admin-layout">
      <AdminNav />
      <main className="admin-main">
        <TimelineManager initialItems={data.timelineItems} source={data.source} />
      </main>
    </div>
  );
}
