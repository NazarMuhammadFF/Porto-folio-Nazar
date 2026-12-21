import { getPasswordSource, requireAdminSession } from "../../../lib/auth";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { AdminNav } from "../../../components/admin/AdminNav";
import { ProfileForm } from "../../../components/admin/ProfileForm";
import { SectionOrderManager } from "../../../components/admin/SectionOrderManager";
import { PasswordChangeForm } from "../../../components/admin/PasswordChangeForm";
import "./profile.css";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  await requireAdminSession("/admin/profile");
  const [data, passwordSource] = await Promise.all([
    getPortfolioData({ includeDrafts: true }),
    getPasswordSource(),
  ]);

  return (
    <div className="admin-layout">
      <AdminNav />
      <main className="admin-main">
        <ProfileForm initialProfile={data.profile} source={data.source} />
        <SectionOrderManager
          initialOrder={data.profile.sectionOrder}
          source={data.source}
        />
        <PasswordChangeForm initialSource={passwordSource} />
      </main>
    </div>
  );
}
