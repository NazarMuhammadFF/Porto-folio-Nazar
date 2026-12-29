import { requireAdminSession } from "../../../lib/auth";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { isDraftPreviewActive } from "../../../lib/preview";
import { AdminNav } from "../../../components/admin/AdminNav";
import { PreviewPane } from "../../../components/admin/PreviewPane";

export const dynamic = "force-dynamic";

export default async function AdminPreviewPage() {
  await requireAdminSession("/admin/preview");
  const [data, previewDrafts] = await Promise.all([
    getPortfolioData({ includeDrafts: true }),
    isDraftPreviewActive(),
  ]);

  const publishedCount = data.projects.filter((project) => project.status === "published").length;
  const draftCount = data.projects.filter((project) => project.status === "draft").length;

  return (
    <div className="admin-layout">
      <AdminNav draftPreviewActive={previewDrafts} />
      <main className="admin-main admin-main--wide">
        <PreviewPane
          initialPreviewDrafts={previewDrafts}
          publishedCount={publishedCount}
          draftCount={draftCount}
          source={data.source}
          projects={data.projects.map((p) => ({
            slug: p.slug,
            title: p.title,
            status: p.status,
          }))}
        />
      </main>
    </div>
  );
}
