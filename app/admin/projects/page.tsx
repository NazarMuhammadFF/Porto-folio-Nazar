import { requireAdminSession } from "../../../lib/auth";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { isDraftPreviewActive } from "../../../lib/preview";
import { AdminNav } from "../../../components/admin/AdminNav";
import { ProjectsManager } from "../../../components/admin/ProjectsManager";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAdminSession("/admin/projects");
  const [data, draftPreviewActive] = await Promise.all([
    getPortfolioData({ includeDrafts: true }),
    isDraftPreviewActive(),
  ]);

  return (
    <div className="admin-layout">
      <AdminNav draftPreviewActive={draftPreviewActive} />
      <main className="admin-main">
        <ProjectsManager initialProjects={data.projects} source={data.source} />
      </main>
    </div>
  );
}
