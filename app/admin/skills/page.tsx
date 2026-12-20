import { requireAdminSession } from "../../../lib/auth";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { AdminNav } from "../../../components/admin/AdminNav";
import { SkillsToolsManager } from "../../../components/admin/SkillsToolsManager";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  await requireAdminSession("/admin/skills");
  const data = await getPortfolioData({ includeDrafts: true });

  return (
    <div className="admin-layout">
      <AdminNav />
      <main className="admin-main">
        <SkillsToolsManager
          initialSkills={data.skills}
          initialToolGroups={data.toolGroups}
          source={data.source}
        />
      </main>
    </div>
  );
}
