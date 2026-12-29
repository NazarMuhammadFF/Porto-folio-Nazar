import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminSession, resolveEmailResetConfig } from "../../../lib/auth";
import { ForgotPasswordForm } from "../../../components/admin/ForgotPasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lupa Password Admin",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function AdminForgotPasswordPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const { configured } = await resolveEmailResetConfig();

  return (
    <main className="admin-login">
      <div className="admin-login__card">
        <Link className="admin-login__back" href="/admin/login">
          <ArrowLeft size={15} aria-hidden="true" />
          Kembali ke Login Admin
        </Link>

        <p className="eyebrow">Account Recovery</p>
        <h1>Lupa Password?</h1>
        <p className="admin-login__subtitle">
          Masukkan email admin terdaftar untuk menerima tautan reset password sekali pakai yang berlaku selama 15 menit.
        </p>

        <ForgotPasswordForm configured={configured} />
      </div>
    </main>
  );
}
