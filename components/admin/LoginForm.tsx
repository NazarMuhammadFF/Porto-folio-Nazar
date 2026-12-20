"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";

type LoginFormProps = {
  nextPath: string;
  configured: boolean;
};

export function LoginForm({ nextPath, configured }: LoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password, next: nextPath }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Gagal masuk. Silakan coba lagi.");
        return;
      }

      router.replace(data.redirectTo ?? "/admin");
      router.refresh();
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
          Env auth belum dikonfigurasi. Isi <code>ADMIN_SESSION_SECRET</code> dan{" "}
          <code>ADMIN_PASSWORD_HASH</code> (atau <code>ADMIN_PASSWORD</code>).
        </div>
      )}

      <label className="admin-field">
        <span>Password Admin</span>
        <div className="admin-input-wrap">
          <Lock size={16} aria-hidden="true" />
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Masukkan password admin"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={submitting}
          />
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
        disabled={submitting || !configured}
      >
        {submitting ? "Memverifikasi..." : "Masuk ke Dashboard"}
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
