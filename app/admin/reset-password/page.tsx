import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { isValidResetTokenFormat } from "../../../lib/password-reset";
import { ResetPasswordForm } from "../../../components/admin/ResetPasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Password Admin",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function AdminResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const rawToken = typeof params.token === "string" ? params.token.trim() : "";
  const hasValidTokenFormat = isValidResetTokenFormat(rawToken);

  return (
    <main className="admin-login">
      <div className="admin-login__card">
        <Link className="admin-login__back" href="/admin/login">
          <ArrowLeft size={15} aria-hidden="true" />
          Kembali ke Login Admin
        </Link>

        <p className="eyebrow">Account Recovery</p>
        <h1>Atur Password Baru</h1>

        {hasValidTokenFormat ? (
          <>
            <p className="admin-login__subtitle">
              Masukkan password baru minimal 8 karakter untuk mengganti akses admin portofolio Anda.
            </p>
            <ResetPasswordForm initialToken={rawToken} />
          </>
        ) : (
          <div className="admin-login__form">
            <div className="admin-alert admin-alert--error" role="alert">
              Tautan reset password tidak valid atau tidak lengkap. Silakan minta tautan baru.
            </div>
            <Link
              className="button button--primary admin-login__submit"
              href="/admin/forgot-password"
            >
              Minta Tautan Reset Baru
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
