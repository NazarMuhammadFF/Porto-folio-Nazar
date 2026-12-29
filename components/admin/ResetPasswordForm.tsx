"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";

type ResetPasswordFormProps = {
  initialToken: string;
};

export function ResetPasswordForm({ initialToken }: ResetPasswordFormProps) {
  const router = useRouter();
  const [token] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Remove the raw reset token from the address bar to minimize accidental leakage.
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("token=")) {
      window.history.replaceState(null, "", "/admin/reset-password");
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword.length > 128) {
      setError("Password baru maksimal 128 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword,
          confirmPassword,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Gagal mereset password. Silakan coba lagi.");
        return;
      }

      router.replace("/admin/login?reset=success");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="admin-login__form" onSubmit={handleSubmit}>
      <label className="admin-field">
        <span>Password Baru</span>
        <div className="admin-input-wrap admin-login__password-wrap">
          <Lock size={16} aria-hidden="true" />
          <input
            type={showNew ? "text" : "password"}
            name="newPassword"
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            minLength={8}
            maxLength={128}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            disabled={submitting}
          />
          <button
            type="button"
            className="admin-login__password-toggle"
            onClick={() => setShowNew((prev) => !prev)}
            aria-label={showNew ? "Sembunyikan password baru" : "Lihat password baru"}
          >
            {showNew ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        </div>
      </label>

      <label className="admin-field">
        <span>Konfirmasi Password Baru</span>
        <div className="admin-input-wrap admin-login__password-wrap">
          <Lock size={16} aria-hidden="true" />
          <input
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Ulangi password baru"
            minLength={8}
            maxLength={128}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            disabled={submitting}
          />
          <button
            type="button"
            className="admin-login__password-toggle"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={
              showConfirm
                ? "Sembunyikan konfirmasi password baru"
                : "Lihat konfirmasi password baru"
            }
          >
            {showConfirm ? (
              <EyeOff size={16} aria-hidden="true" />
            ) : (
              <Eye size={16} aria-hidden="true" />
            )}
          </button>
        </div>
      </label>

      {error && (
        <p className="admin-alert admin-alert--error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="button button--primary admin-login__submit"
        disabled={submitting}
      >
        {submitting ? "Menyimpan..." : "Simpan Password Baru"}
        <ArrowRight size={17} aria-hidden="true" />
      </button>

      <div className="admin-login__footer">
        <Link className="admin-login__link" href="/admin/forgot-password">
          Tautan kedaluwarsa? Minta tautan baru
        </Link>
      </div>
    </form>
  );
}
