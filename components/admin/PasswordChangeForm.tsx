"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";

type PasswordChangeFormProps = {
  initialSource: "d1" | "env";
};

export function PasswordChangeForm({ initialSource }: PasswordChangeFormProps) {
  const [source, setSource] = useState<"d1" | "env">(initialSource);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!currentPassword) {
      setFeedback({ type: "error", text: "Password saat ini wajib diisi." });
      return;
    }
    if (newPassword.length < 8) {
      setFeedback({ type: "error", text: "Password baru minimal 8 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        text: "Konfirmasi password baru tidak cocok.",
      });
      return;
    }
    if (newPassword === currentPassword) {
      setFeedback({
        type: "error",
        text: "Password baru harus berbeda dari password saat ini.",
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        source?: "d1" | "env";
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal memperbarui password admin.",
        });
        return;
      }

      if (data.source) setSource(data.source);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setFeedback({
        type: "ok",
        text:
          data.message ??
          "Password admin berhasil diperbarui. Sesi aktif tetap berlaku.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi gagal saat memperbarui password admin.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-section password-settings-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Security</p>
          <h2>Keamanan &amp; Password Admin</h2>
          <p className="admin-shell__meta">
            Ubah password untuk login ke dashboard admin. Disimpan sebagai hash PBKDF2-SHA256 di tabel terpisah <code>admin_settings</code>.
          </p>
        </div>
        <span className={`admin-pill ${source === "d1" ? "is-live" : ""}`}>
          <ShieldCheck size={13} aria-hidden="true" />
          {source === "d1" ? "Sumber: Cloudflare D1" : "Sumber: Environment"}
        </span>
      </div>

      {feedback && (
        <div
          className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      <form className="admin-panel profile-card" onSubmit={handleSubmit}>
        <div className="profile-card__head">
          <div>
            <h3>Ganti Password Login</h3>
            <p>
              {source === "d1"
                ? "Password aktif saat ini tersimpan aman di Cloudflare D1."
                : "Saat ini memakai secret environment (.dev.vars / wrangler secret). Setelah diganti, password baru akan disimpan di Cloudflare D1."}
            </p>
          </div>
        </div>

        <div className="admin-form-grid">
          <label className="admin-field admin-field--full">
            <span>Password Saat Ini</span>
            <div className="admin-input-wrap password-input-wrap">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Masukkan password saat ini"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? "Sembunyikan password saat ini" : "Lihat password saat ini"}
              >
                {showCurrent ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </label>

          <label className="admin-field">
            <span>Password Baru</span>
            <div className="admin-input-wrap password-input-wrap">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                minLength={8}
                maxLength={128}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? "Sembunyikan password baru" : "Lihat password baru"}
              >
                {showNew ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </label>

          <label className="admin-field">
            <span>Konfirmasi Password Baru</span>
            <div className="admin-input-wrap password-input-wrap">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Ulangi password baru"
                minLength={8}
                maxLength={128}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? "Sembunyikan konfirmasi password" : "Lihat konfirmasi password"}
              >
                {showConfirm ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </label>
        </div>

        <div className="section-order-footer">
          <p>Setelah berhasil disimpan, gunakan password baru saat login berikutnya.</p>
          <button type="submit" className="button button--primary" disabled={saving}>
            <KeyRound size={16} aria-hidden="true" />
            {saving ? "Menyimpan..." : "Simpan Password Baru"}
          </button>
        </div>
      </form>
    </section>
  );
}
