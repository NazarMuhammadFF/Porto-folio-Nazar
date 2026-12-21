"use client";

import { useState, type FormEvent } from "react";
import { ImageIcon, Save, Trash2 } from "lucide-react";
import type { SiteProfileData } from "../../lib/portfolio-repository";

type ProfileFormProps = {
  initialProfile: SiteProfileData;
  source: "d1" | "fallback";
};

export function ProfileForm({ initialProfile, source }: ProfileFormProps) {
  const [profile, setProfile] = useState({
    ...initialProfile,
    statusesText: initialProfile.statuses.join(", "),
  });
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [previewReveal, setPreviewReveal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const avatarUrl = (profile.avatarUrl ?? "").trim();
  const hasAvatar = Boolean(avatarUrl && avatarUrl !== "#");
  const monogram = (profile.displayName || "N").trim().charAt(0).toUpperCase() || "N";
  const statusChips = profile.statusesText
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          displayName: profile.displayName,
          fullName: profile.fullName,
          heroGreeting: profile.heroGreeting,
          heroHeadline: profile.heroHeadline,
          heroHighlight: profile.heroHighlight,
          heroDescription: profile.heroDescription,
          aboutText: profile.aboutText,
          locationLabel: profile.locationLabel,
          statuses: profile.statusesText,
          email: profile.email,
          phone: profile.phone,
          whatsappUrl: profile.whatsappUrl,
          githubUrl: profile.githubUrl,
          linkedinUrl: profile.linkedinUrl,
          cvUrl: profile.cvUrl,
          avatarUrl,
        }),
      });
      const data = (await response.json()) as { profile?: SiteProfileData; error?: string };
      if (!response.ok || !data.profile) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan profil." });
        return;
      }
      setProfile({
        ...data.profile,
        statusesText: data.profile.statuses.join(", "),
      });
      setAvatarBroken(false);
      setFeedback({ type: "ok", text: "Profil, foto Hero & kontak berhasil disimpan." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan profil." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Identity & Contact</p>
          <h1>Profil, Foto Hero & Kontak</h1>
          <p className="admin-shell__meta">
            Sumber data: <strong>{source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      <form className="profile-form-stack" onSubmit={handleSubmit}>
        <section className="admin-panel profile-card">
          <div className="profile-card__head">
            <div>
              <h2>Identitas & Card Hero</h2>
              <p>Atur sapaan utama serta foto yang terungkap saat kartu Hero di-hover.</p>
            </div>
          </div>

          <div className="profile-hero-split">
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Nama Panggilan</span>
                <input
                  className="admin-input"
                  value={profile.displayName}
                  onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span>Nama Lengkap</span>
                <input
                  className="admin-input"
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span>Sapaan Hero</span>
                <input
                  className="admin-input"
                  value={profile.heroGreeting}
                  onChange={(e) => setProfile({ ...profile, heroGreeting: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span>Headline Hero</span>
                <input
                  className="admin-input"
                  value={profile.heroHeadline}
                  onChange={(e) => setProfile({ ...profile, heroHeadline: e.target.value })}
                />
              </label>
              <label className="admin-field admin-field--full">
                <span>Highlight Hero</span>
                <input
                  className="admin-input"
                  value={profile.heroHighlight}
                  onChange={(e) => setProfile({ ...profile, heroHighlight: e.target.value })}
                />
              </label>
              <label className="admin-field admin-field--full">
                <span>Deskripsi Hero</span>
                <textarea
                  className="admin-input"
                  rows={3}
                  value={profile.heroDescription}
                  onChange={(e) => setProfile({ ...profile, heroDescription: e.target.value })}
                />
              </label>
            </div>

            <aside className="profile-avatar-card">
              <div className="profile-avatar-card__head">
                <div className="profile-avatar-card__label">
                  <ImageIcon size={15} aria-hidden="true" />
                  <span>Foto Card Hero</span>
                </div>
                <span
                  className={`admin-pill ${
                    avatarBroken
                      ? "is-draft"
                      : hasAvatar
                        ? "is-live"
                        : ""
                  }`}
                >
                  {avatarBroken
                    ? "Error"
                    : hasAvatar
                      ? "Aktif"
                      : "Monogram"}
                </span>
              </div>

              <div
                className={`profile-avatar-preview ${
                  hasAvatar && !avatarBroken ? "has-photo" : ""
                } ${previewReveal ? "is-revealed" : ""}`}
                onMouseEnter={() => {
                  if (hasAvatar && !avatarBroken) setPreviewReveal(true);
                }}
                onMouseLeave={() => setPreviewReveal(false)}
              >
                <div className="profile-avatar-preview__monogram" aria-hidden="true">
                  <strong>{monogram}</strong>
                  {!hasAvatar && <span>Tampil monogram default</span>}
                  {avatarBroken && <span>URL foto gagal dimuat</span>}
                </div>
                {hasAvatar && !avatarBroken && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt="Preview foto card hero"
                    className="profile-avatar-preview__img"
                    onError={() => {
                      setAvatarBroken(true);
                      setPreviewReveal(false);
                    }}
                  />
                )}
              </div>

              {hasAvatar && !avatarBroken && (
                <div className="profile-avatar-toggle" role="group" aria-label="Mode preview kartu Hero">
                  <button
                    type="button"
                    className={!previewReveal ? "is-active" : ""}
                    onClick={() => setPreviewReveal(false)}
                  >
                    Normal
                  </button>
                  <button
                    type="button"
                    className={previewReveal ? "is-active" : ""}
                    onClick={() => setPreviewReveal(true)}
                  >
                    Hover Reveal
                  </button>
                </div>
              )}

              <label className="admin-field">
                <span>URL / Path Foto</span>
                <input
                  className="admin-input"
                  placeholder="/images/foto-nazar.png"
                  value={profile.avatarUrl ?? ""}
                  onChange={(e) => {
                    setAvatarBroken(false);
                    setProfile({ ...profile, avatarUrl: e.target.value });
                  }}
                />
                <small className="admin-field__hint">
                  Simpan file di <code>public/images/</code> lalu isi{" "}
                  <code>/images/nama-file.png</code>, atau tempel URL gambar HTTPS
                  publik. Foto terungkap dari tengah saat kartu Hero di-hover.
                </small>
              </label>

              {hasAvatar && (
                <button
                  type="button"
                  className="button button--secondary admin-btn-danger profile-avatar-clear"
                  onClick={() => {
                    setAvatarBroken(false);
                    setPreviewReveal(false);
                    setProfile({ ...profile, avatarUrl: "" });
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" /> Hapus Foto
                </button>
              )}
            </aside>
          </div>
        </section>

        <section className="admin-panel profile-card">
          <div className="profile-card__head">
            <div>
              <h2>Tentang Saya & Status</h2>
              <p>Tampil pada bagian About & kartu status di atas timeline karir.</p>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Lokasi / Zona Waktu</span>
              <input
                className="admin-input"
                value={profile.locationLabel}
                onChange={(e) => setProfile({ ...profile, locationLabel: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>Status Chips (pisahkan koma)</span>
              <input
                className="admin-input"
                value={profile.statusesText}
                onChange={(e) => setProfile({ ...profile, statusesText: e.target.value })}
              />
            </label>
            {statusChips.length > 0 && (
              <div className="admin-field--full profile-status-preview">
                {statusChips.map((chip) => (
                  <span key={chip} className="admin-pill">
                    {chip}
                  </span>
                ))}
              </div>
            )}
            <label className="admin-field admin-field--full">
              <span>Deskripsi Tentang Saya (About)</span>
              <textarea
                className="admin-input"
                rows={3}
                value={profile.aboutText}
                onChange={(e) => setProfile({ ...profile, aboutText: e.target.value })}
              />
            </label>
          </div>
        </section>

        <section className="admin-panel profile-card">
          <div className="profile-card__head">
            <div>
              <h2>Kontak, Tautan Sosial & CV</h2>
              <p>Dipakai di Hero, bagian Kontak, dan Footer.</p>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Email</span>
              <input
                type="email"
                className="admin-input"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>Nomor Telepon</span>
              <input
                className="admin-input"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>URL WhatsApp</span>
              <input
                className="admin-input"
                value={profile.whatsappUrl}
                onChange={(e) => setProfile({ ...profile, whatsappUrl: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>URL GitHub</span>
              <input
                className="admin-input"
                value={profile.githubUrl}
                onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>URL LinkedIn</span>
              <input
                className="admin-input"
                value={profile.linkedinUrl}
                onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>URL File CV (PDF / Google Drive)</span>
              <input
                className="admin-input"
                placeholder="/cv-nazar.pdf atau link Google Drive"
                value={profile.cvUrl}
                onChange={(e) => setProfile({ ...profile, cvUrl: e.target.value })}
              />
              <small className="admin-field__hint">
                Pakai <code>/cv-nazar.pdf</code> (folder <code>public/</code>) atau link Google Drive publik
                (<code>https://drive.google.com/file/d/&lt;ID&gt;/view</code>).
              </small>
            </label>
          </div>
        </section>

        <div className="profile-form-actions">
          <button type="submit" className="button button--primary" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? "Menyimpan..." : "Simpan Profil & Foto Hero"}
          </button>
        </div>
      </form>
    </div>
  );
}
