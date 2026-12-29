"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

type ForgotPasswordFormProps = {
  configured: boolean;
};

export function ForgotPasswordForm({ configured }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured) return;
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Gagal memproses permintaan reset password.");
        return;
      }

      setSuccess(
        data.message ??
          "Jika email terdaftar dan layanan aktif, tautan reset telah dikirim.",
      );
      setEmail("");
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="admin-login__form" onSubmit={handleSubmit}>
      {!configured && (
        <div className="admin-alert admin-alert--warning" role="alert">
          Layanan email reset password belum aktif pada server ini. Hubungi pengelola untuk mengonfigurasi pengiriman email reset.
        </div>
      )}

      {success && (
        <div className="admin-alert admin-alert--ok" role="status">
          {success}
        </div>
      )}

      <label className="admin-field">
        <span>Email Admin</span>
        <div className="admin-input-wrap">
          <Mail size={16} aria-hidden="true" />
          <input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="admin@domainanda.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={submitting}
          />
        </div>
        <span className="admin-field__hint">
          Demi keamanan, sistem tidak menampilkan apakah suatu email terdaftar. Tautan hanya dapat digunakan 1 kali.
        </span>
      </label>

      {error && (
        <p className="admin-alert admin-alert--error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="button button--primary admin-login__submit"
        disabled={submitting || !configured}
      >
        {submitting ? "Mengirim tautan..." : "Kirim Tautan Reset"}
        <ArrowRight size={17} aria-hidden="true" />
      </button>

      <div className="admin-login__footer">
        <Link className="admin-login__link" href="/admin/login">
          Sudah ingat password? Masuk sekarang
        </Link>
      </div>
    </form>
  );
}
