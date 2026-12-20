import { requireAdminSession } from "../../../lib/auth";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { AdminNav } from "../../../components/admin/AdminNav";
import { ProjectsManager } from "../../../components/admin/ProjectsManager";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAdminSession("/admin/projects");
  const data = await getPortfolioData({ includeDrafts: true });

  return (
    <div className="admin-layout">
      <AdminNav />
      <main className="admin-main">
        <ProjectsManager initialProjects={data.projects} source={data.source} />
      </main>
    </div>
  );
}
