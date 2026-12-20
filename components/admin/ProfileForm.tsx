"use client";

import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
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
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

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
          avatarUrl: profile.avatarUrl ?? "",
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
      setFeedback({ type: "ok", text: "Profil & kontak berhasil disimpan." });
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
          <h1>Profil, Kontak & CV</h1>
          <p className="admin-shell__meta">
            Sumber data: <strong>{source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>
      </div>

      {feedback && (
        <div className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`} role="status">
          {feedback.text}
        </div>
      )}

      <form className="admin-panel" onSubmit={handleSubmit}>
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
            <span>Lokasi / Zona Waktu</span>
            <input
              className="admin-input"
              value={profile.locationLabel}
              onChange={(e) => setProfile({ ...profile, locationLabel: e.target.value })}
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
          <label className="admin-field">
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
          <label className="admin-field admin-field--full">
            <span>Tentang Saya (About)</span>
            <textarea
              className="admin-input"
              rows={4}
              value={profile.aboutText}
              onChange={(e) => setProfile({ ...profile, aboutText: e.target.value })}
            />
          </label>
          <label className="admin-field admin-field--full">
            <span>Status Chips (pisahkan dengan koma)</span>
            <input
              className="admin-input"
              value={profile.statusesText}
              onChange={(e) => setProfile({ ...profile, statusesText: e.target.value })}
            />
          </label>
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

        <div className="admin-panel__actions">
          <button type="submit" className="button button--primary" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </div>
      </form>
    </div>
  );
}
