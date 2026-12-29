import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminSession, getAuthConfig } from "../../../lib/auth";
import { safeRedirectPath } from "../../../lib/auth-crypto";
import { LoginForm } from "../../../components/admin/LoginForm";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{ next?: string; reset?: string }>;
};

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = safeRedirectPath(params.next, "/admin");
  const resetSuccess = params.reset === "success";
  const session = await getAdminSession();
  if (session) {
    redirect(nextPath);
  }

  const { configured } = getAuthConfig();

  return (
    <main className="admin-login">
      <div className="admin-login__card">
        <Link className="admin-login__back" href="/">
          <ArrowLeft size={15} aria-hidden="true" />
          Kembali ke Portofolio
        </Link>

        <p className="eyebrow">Admin Access</p>
        <h1>Masuk ke Dashboard</h1>
        <p className="admin-login__subtitle">
          Area khusus pengelola untuk mengatur konten proyek, profil, preview, dan statistik portofolio.
        </p>

        <LoginForm
          nextPath={nextPath}
          configured={configured}
          resetSuccess={resetSuccess}
        />
      </div>
    </main>
  );
}
