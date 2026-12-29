"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Mail, Save, Send, Trash2 } from "lucide-react";
import type { PublicEmailSettingsResponse } from "../../lib/password-reset";

type EmailSettingsCardProps = {
  initialSettings: PublicEmailSettingsResponse;
};

function isNonLocalHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    return host !== "localhost" && host !== "127.0.0.1" && host !== "[::1]";
  } catch {
    return false;
  }
}

export function EmailSettingsCard({ initialSettings }: EmailSettingsCardProps) {
  const [settings, setSettings] =
    useState<PublicEmailSettingsResponse>(initialSettings);
  const [enabled, setEnabled] = useState(initialSettings.enabled);
  const [resetEmail, setResetEmail] = useState(initialSettings.resetEmail);
  const [fromEmail, setFromEmail] = useState(initialSettings.fromEmail);
  const [appUrl, setAppUrl] = useState(initialSettings.appUrl);
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [confirmClearKey, setConfirmClearKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [clearingKey, setClearingKey] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const isDirty =
    enabled !== settings.enabled ||
    resetEmail.trim().toLowerCase() !== settings.resetEmail.trim().toLowerCase() ||
    fromEmail.trim() !== settings.fromEmail.trim() ||
    appUrl.trim() !== settings.appUrl.trim() ||
    apiKey.length > 0;

  const statusTone = !settings.enabled
    ? "is-disabled"
    : settings.configured
      ? "is-live"
      : "is-draft";
  const statusLabel = !settings.enabled
    ? "Nonaktif"
    : settings.configured
      ? "Aktif"
      : "Belum Lengkap";

  const sourceLabel =
    settings.apiKeySource === "d1"
      ? "Tersimpan aman di D1"
      : settings.apiKeySource === "env"
        ? "Dari Env Server"
        : "Belum diatur";

  const showHttpWarning = isNonLocalHttpUrl(appUrl);

  async function applyServerState(data: PublicEmailSettingsResponse) {
    setSettings(data);
    setEnabled(data.enabled);
    setResetEmail(data.resetEmail);
    setFromEmail(data.fromEmail);
    setAppUrl(data.appUrl);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setConfirmClearKey(false);
    setSaving(true);

    try {
      const payload: Record<string, unknown> = {
        enabled,
        resetEmail,
        fromEmail,
        appUrl,
      };
      if (apiKey.length > 0) {
        payload.apiKey = apiKey;
      }

      const response = await fetch("/api/admin/settings/email", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as Partial<PublicEmailSettingsResponse> & {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal menyimpan pengaturan email reset.",
        });
        return;
      }

      await applyServerState({
        enabled: Boolean(data.enabled),
        resetEmail: data.resetEmail ?? "",
        fromEmail: data.fromEmail ?? "",
        appUrl: data.appUrl ?? "",
        hasApiKey: Boolean(data.hasApiKey),
        apiKeyHint: data.apiKeyHint ?? "",
        apiKeySource: data.apiKeySource ?? "none",
        apiKeyDecryptFailed: Boolean(data.apiKeyDecryptFailed),
        configured: Boolean(data.configured),
        envFallback: data.envFallback ?? settings.envFallback,
      });
      setApiKey("");
      setShowApiKey(false);
      setFeedback({
        type: "ok",
        text: data.message ?? "Pengaturan email reset password berhasil disimpan.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi gagal saat menyimpan pengaturan email.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleClearKey() {
    if (!confirmClearKey) {
      setConfirmClearKey(true);
      return;
    }

    setFeedback(null);
    setClearingKey(true);
    try {
      const response = await fetch("/api/admin/settings/email", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clearApiKey: true }),
      });
      const data = (await response.json()) as Partial<PublicEmailSettingsResponse> & {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal menghapus API key dari database.",
        });
        return;
      }

      await applyServerState({
        enabled: Boolean(data.enabled),
        resetEmail: data.resetEmail ?? "",
        fromEmail: data.fromEmail ?? "",
        appUrl: data.appUrl ?? "",
        hasApiKey: Boolean(data.hasApiKey),
        apiKeyHint: data.apiKeyHint ?? "",
        apiKeySource: data.apiKeySource ?? "none",
        apiKeyDecryptFailed: Boolean(data.apiKeyDecryptFailed),
        configured: Boolean(data.configured),
        envFallback: data.envFallback ?? settings.envFallback,
      });
      setConfirmClearKey(false);
      setFeedback({
        type: "ok",
        text:
          data.message ??
          "API key D1 dihapus. Sistem kembali memakai fallback environment jika tersedia.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi gagal saat menghapus API key D1.",
      });
    } finally {
      setClearingKey(false);
    }
  }

  async function handleSendTest() {
    setFeedback(null);
    setConfirmClearKey(false);
    setTesting(true);
    try {
      const response = await fetch("/api/admin/settings/email/test", {
        method: "POST",
      });
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal mengirim email tes.",
        });
        return;
      }

      setFeedback({
        type: "ok",
        text: data.message ?? "Email tes berhasil dikirim.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi gagal saat mengirim email tes.",
      });
    } finally {
      setTesting(false);
    }
  }

  const canSendTest =
    settings.enabled &&
    settings.hasApiKey &&
    Boolean(settings.resetEmail) &&
    !saving &&
    !testing &&
    !clearingKey &&
    !isDirty;

  return (
    <section className="admin-section email-settings-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Recovery Email</p>
          <h2>Pengaturan Email Reset Password (Resend)</h2>
          <p className="admin-shell__meta">
            Atur pengiriman tautan lupa password admin melalui Resend. API key dienkripsi AES-256-GCM sebelum disimpan ke database D1.
          </p>
        </div>
        <div className="email-settings-badges">
          <span className={`admin-pill ${statusTone}`}>
            <Mail size={13} aria-hidden="true" />
            {statusLabel}
          </span>
          <span className="admin-pill">{sourceLabel}</span>
        </div>
      </div>

      {settings.apiKeyDecryptFailed && (
        <div className="admin-alert admin-alert--warning" role="alert">
          API key yang tersimpan di database tidak dapat didekripsi (kemungkinan <code>ADMIN_SESSION_SECRET</code> berubah). Masukkan ulang Resend API key atau hapus key D1.
        </div>
      )}

      {feedback && (
        <div
          className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      <form className="admin-panel profile-card" onSubmit={handleSave}>
        <div className="email-toggle-row">
          <div>
            <h3>Aktifkan Pengiriman Email Reset</h3>
            <p>
              Saat dinonaktifkan, halaman lupa password tidak akan mengirim tautan reset meski kredensial tersimpan.
            </p>
          </div>
          <label className="admin-switch">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(event) => setEnabled(event.target.checked)}
              aria-label="Aktifkan pengiriman email reset password"
            />
            <span className="admin-switch__track" aria-hidden="true" />
            <span className="admin-switch__label">
              {enabled ? "Aktif" : "Nonaktif"}
            </span>
          </label>
        </div>

        <div className="admin-form-grid">
          <label className="admin-field">
            <span>Email Admin Tujuan Reset</span>
            <div className="admin-input-wrap">
              <input
                type="email"
                value={resetEmail}
                onChange={(event) => setResetEmail(event.target.value)}
                autoComplete="email"
                placeholder="admin@domainanda.com"
              />
            </div>
            {settings.envFallback.hasResetEmail && (
              <span className="admin-field__hint">
                Fallback environment tersedia untuk <code>ADMIN_RESET_EMAIL</code>.
              </span>
            )}
          </label>

          <label className="admin-field">
            <span>Email Pengirim (From) — Opsional</span>
            <div className="admin-input-wrap">
              <input
                type="text"
                value={fromEmail}
                onChange={(event) => setFromEmail(event.target.value)}
                placeholder="Porto Admin <onboarding@resend.dev>"
              />
            </div>
            <span className="admin-field__hint">
              Kosongkan untuk memakai default <code>onboarding@resend.dev</code>
              {settings.envFallback.hasFromEmail ? " atau fallback env." : "."}
            </span>
          </label>

          <label className="admin-field admin-field--full">
            <span>URL Publik Aplikasi (APP_URL) — Opsional</span>
            <div className="admin-input-wrap">
              <input
                type="url"
                value={appUrl}
                onChange={(event) => setAppUrl(event.target.value)}
                placeholder="https://portofolio-anda.com"
              />
            </div>
            {showHttpWarning ? (
              <span className="admin-field__hint email-hint-warning">
                Di produksi, tautan reset hanya dibuat untuk protokol <strong>https://</strong> (kecuali localhost).
              </span>
            ) : (
              <span className="admin-field__hint">
                Dipakai sebagai basis tautan reset di email. Di produksi disarankan memakai <code>https://</code>
                {settings.envFallback.hasAppUrl ? " (fallback env tersedia)." : "."}
              </span>
            )}
          </label>

          <div className="admin-field admin-field--full">
            <div className="email-key-label-row">
              <label htmlFor="resend-api-key-input">Resend API Key</label>
              {settings.apiKeySource === "d1" && (
                <button
                  type="button"
                  className="email-clear-key-btn"
                  onClick={handleClearKey}
                  disabled={saving || testing || clearingKey}
                >
                  <Trash2 size={13} aria-hidden="true" />
                  {clearingKey
                    ? "Menghapus..."
                    : confirmClearKey
                      ? "Konfirmasi hapus key D1"
                      : "Hapus key D1"}
                </button>
              )}
            </div>
            <div className="admin-input-wrap password-input-wrap">
              <input
                id="resend-api-key-input"
                type={showApiKey ? "text" : "password"}
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                autoComplete="new-password"
                placeholder={
                  settings.apiKeyHint
                    ? `Biarkan kosong untuk mempertahankan ${settings.apiKeyHint}`
                    : "re_..."
                }
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowApiKey((v) => !v)}
                aria-label={
                  showApiKey
                    ? "Sembunyikan Resend API key"
                    : "Lihat Resend API key"
                }
              >
                {showApiKey ? (
                  <EyeOff size={16} aria-hidden="true" />
                ) : (
                  <Eye size={16} aria-hidden="true" />
                )}
              </button>
            </div>
            <span className="admin-field__hint">
              Key hanya disimpan dalam bentuk terenkripsi (AES-256-GCM) dan tidak pernah ditampilkan kembali secara utuh.
              {settings.apiKeySource === "env"
                ? " Saat ini memakai fallback environment server."
                : ""}
            </span>
          </div>
        </div>

        <p className="email-setup-note">
          Belum punya API key? Buat akun gratis di <strong>resend.com</strong>, buka menu <em>API Keys → Create API Key</em>, lalu tempel langsung ke kolom di atas (jangan bagikan API key lewat chat).
          Selama masih memakai pengirim default <code>onboarding@resend.dev</code>, email hanya dapat dikirim ke alamat email akun Resend Anda sampai domain pribadi diverifikasi.
        </p>

        <div className="section-order-footer">
          <div className="section-order-footer__status">
            <span
              className={`section-order-footer__dot ${isDirty ? "is-dirty" : "is-saved"}`}
              aria-hidden="true"
            />
            <p>
              {isDirty
                ? "Ada perubahan belum disimpan. Simpan terlebih dahulu sebelum mengirim email tes."
                : "Pengaturan tersinkron dengan server. Email tes dikirim ke alamat tujuan aktif."}
            </p>
          </div>
          <div className="section-order-footer__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={handleSendTest}
              disabled={!canSendTest}
            >
              <Send size={15} aria-hidden="true" />
              {testing ? "Mengirim..." : "Kirim Email Tes"}
            </button>
            <button
              type="submit"
              className="button button--primary"
              disabled={saving || testing || clearingKey}
            >
              <Save size={15} aria-hidden="true" />
              {saving ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
