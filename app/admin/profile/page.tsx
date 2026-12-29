import {
  getPasswordSource,
  requireAdminSession,
  resolveEmailResetConfig,
} from "../../../lib/auth";
import { toPublicEmailSettingsResponse } from "../../../lib/password-reset";
import { getPortfolioData } from "../../../lib/portfolio-repository";
import { isDraftPreviewActive } from "../../../lib/preview";
import { AdminNav } from "../../../components/admin/AdminNav";
import { ProfileForm } from "../../../components/admin/ProfileForm";
import { SectionOrderManager } from "../../../components/admin/SectionOrderManager";
import { PasswordChangeForm } from "../../../components/admin/PasswordChangeForm";
import { EmailSettingsCard } from "../../../components/admin/EmailSettingsCard";
import "./profile.css";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  await requireAdminSession("/admin/profile");
  const [data, passwordSource, emailResetConfig, draftPreviewActive] = await Promise.all([
    getPortfolioData({ includeDrafts: true }),
    getPasswordSource(),
    resolveEmailResetConfig(),
    isDraftPreviewActive(),
  ]);

  return (
    <div className="admin-layout">
      <AdminNav draftPreviewActive={draftPreviewActive} />
      <main className="admin-main">
        <ProfileForm initialProfile={data.profile} source={data.source} />
        <SectionOrderManager
          initialOrder={data.profile.sectionOrder}
          source={data.source}
        />
        <PasswordChangeForm initialSource={passwordSource} />
        <EmailSettingsCard
          initialSettings={toPublicEmailSettingsResponse(emailResetConfig)}
        />
      </main>
    </div>
  );
}
