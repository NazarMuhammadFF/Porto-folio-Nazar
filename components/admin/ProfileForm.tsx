"use client";

import { useState, type FormEvent } from "react";
import { ImageIcon, Save, Trash2 } from "lucide-react";
import { isPlaceholderSocialUrl } from "../../lib/admin-validation";
import type { ContentLocale } from "../../lib/i18n-content";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { HeroNAnatomy } from "../sections/HeroNAnatomy";
import { LocaleTabs } from "./LocaleTabs";

type ProfileFormProps = {
  initialProfile: SiteProfileData;
  source: "d1" | "fallback";
};

function strVal(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function listVal(value: unknown): string {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string").join(", ")
    : "";
}

function parseListInput(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toProfileState(p: SiteProfileData) {
  return {
    ...p,
    statusesText: p.statuses.join(", "),
    enHeroGreeting: strVal(p.translations?.en?.heroGreeting),
    enHeroHeadline: strVal(p.translations?.en?.heroHeadline),
    enHeroHighlight: strVal(p.translations?.en?.heroHighlight),
    enHeroDescription: strVal(p.translations?.en?.heroDescription),
    enAboutText: strVal(p.translations?.en?.aboutText),
    enStatusesText: listVal(p.translations?.en?.statuses),
    idHeroGreeting: strVal(p.translations?.id?.heroGreeting),
    idHeroHeadline: strVal(p.translations?.id?.heroHeadline),
    idHeroHighlight: strVal(p.translations?.id?.heroHighlight),
    idHeroDescription: strVal(p.translations?.id?.heroDescription),
    idAboutText: strVal(p.translations?.id?.aboutText),
    idStatusesText: listVal(p.translations?.id?.statuses),
  };
}

function isOverride(localizedValue: string, baseValue: string): boolean {
  const a = localizedValue.trim();
  const b = baseValue.trim();
  return Boolean(a && a !== b);
}

export function ProfileForm({ initialProfile, source }: ProfileFormProps) {
  const [profile, setProfile] = useState(() => toProfileState(initialProfile));
  const [activeLocale, setActiveLocale] = useState<ContentLocale>("en");
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [previewReveal, setPreviewReveal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const isEn = activeLocale === "en";
  const avatarUrl = (profile.avatarUrl ?? "").trim();
  const hasAvatar = Boolean(avatarUrl && avatarUrl !== "#");
  const githubIsPlaceholder = isPlaceholderSocialUrl(profile.githubUrl);
  const linkedinIsPlaceholder = isPlaceholderSocialUrl(profile.linkedinUrl);

  const activeHeroGreeting = isEn ? profile.enHeroGreeting : profile.idHeroGreeting;
  const activeHeroHeadline = isEn ? profile.enHeroHeadline : profile.idHeroHeadline;
  const activeHeroHighlight = isEn ? profile.enHeroHighlight : profile.idHeroHighlight;
  const activeHeroDescription = isEn ? profile.enHeroDescription : profile.idHeroDescription;
  const activeAboutText = isEn ? profile.enAboutText : profile.idAboutText;
  const activeStatusesText = isEn ? profile.enStatusesText : profile.idStatusesText;

  const statusChips = parseListInput(activeStatusesText || profile.statusesText);

  const enFilled = [
    profile.enHeroGreeting,
    profile.enHeroHeadline,
    profile.enHeroHighlight,
    profile.enHeroDescription,
    profile.enAboutText,
    profile.enStatusesText,
  ].filter((v) => v.trim()).length;
  const idFilled = [
    profile.idHeroGreeting,
    profile.idHeroHeadline,
    profile.idHeroHighlight,
    profile.idHeroDescription,
    profile.idAboutText,
    profile.idStatusesText,
  ].filter((v) => v.trim()).length;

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
          heroGreeting:
            profile.enHeroGreeting.trim() ||
            profile.idHeroGreeting.trim() ||
            profile.heroGreeting,
          heroHeadline:
            profile.enHeroHeadline.trim() ||
            profile.idHeroHeadline.trim() ||
            profile.heroHeadline,
          heroHighlight:
            profile.enHeroHighlight.trim() ||
            profile.idHeroHighlight.trim() ||
            profile.heroHighlight,
          heroDescription:
            profile.idHeroDescription.trim() ||
            profile.enHeroDescription.trim() ||
            profile.heroDescription,
          aboutText:
            profile.idAboutText.trim() ||
            profile.enAboutText.trim() ||
            profile.aboutText,
          locationLabel: profile.locationLabel,
          statuses:
            profile.enStatusesText.trim() ||
            profile.idStatusesText.trim() ||
            profile.statusesText,
          email: profile.email,
          phone: profile.phone,
          whatsappUrl: profile.whatsappUrl,
          githubUrl: profile.githubUrl,
          linkedinUrl: profile.linkedinUrl,
          cvUrl: profile.cvUrl,
          avatarUrl,
          translations: {
            en: {
              heroGreeting: profile.enHeroGreeting,
              heroHeadline: profile.enHeroHeadline,
              heroHighlight: profile.enHeroHighlight,
              heroDescription: profile.enHeroDescription,
              aboutText: profile.enAboutText,
              statuses: parseListInput(profile.enStatusesText),
            },
            id: {
              heroGreeting: profile.idHeroGreeting,
              heroHeadline: profile.idHeroHeadline,
              heroHighlight: profile.idHeroHighlight,
              heroDescription: profile.idHeroDescription,
              aboutText: profile.idAboutText,
              statuses: parseListInput(profile.idStatusesText),
            },
          },
        }),
      });
      const data = (await response.json()) as { profile?: SiteProfileData; error?: string };
      if (!response.ok || !data.profile) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan profil." });
        return;
      }
      setProfile(toProfileState(data.profile));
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
        <LocaleTabs
          activeLocale={activeLocale}
          onChange={setActiveLocale}
          enStatus={`${enFilled}/6`}
          idStatus={`${idFilled}/6`}
          note="Tab aktif langsung mengedit teks yang tampil di landing page untuk bahasa tersebut tanpa menimpa bahasa lain. Kosongkan field bila ingin memakai fallback kolom utama."
        />

        <section className="admin-panel profile-card">
          <div className="profile-card__head">
            <div>
              <h2>Identitas & Card Hero</h2>
              <p>Atur sapaan utama serta foto yang terungkap lewat pixel mosaic &amp; idle auto-peek di kartu Hero.</p>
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
                <span className="admin-field__label-row">
                  <span>{isEn ? "Sapaan Hero (EN)" : "Sapaan Hero (ID)"}</span>
                  {isOverride(activeHeroGreeting, profile.heroGreeting) && (
                    <span className="admin-field__badge">Override</span>
                  )}
                </span>
                <input
                  className="admin-input"
                  placeholder={profile.heroGreeting}
                  value={activeHeroGreeting}
                  onChange={(e) =>
                    setProfile(
                      isEn
                        ? { ...profile, enHeroGreeting: e.target.value }
                        : { ...profile, idHeroGreeting: e.target.value },
                    )
                  }
                />
              </label>
              <label className="admin-field">
                <span className="admin-field__label-row">
                  <span>{isEn ? "Headline Hero (EN)" : "Headline Hero (ID)"}</span>
                  {isOverride(activeHeroHeadline, profile.heroHeadline) && (
                    <span className="admin-field__badge">Override</span>
                  )}
                </span>
                <input
                  className="admin-input"
                  placeholder={profile.heroHeadline}
                  value={activeHeroHeadline}
                  onChange={(e) =>
                    setProfile(
                      isEn
                        ? { ...profile, enHeroHeadline: e.target.value }
                        : { ...profile, idHeroHeadline: e.target.value },
                    )
                  }
                />
              </label>
              <label className="admin-field admin-field--full">
                <span className="admin-field__label-row">
                  <span>{isEn ? "Highlight Hero (EN)" : "Highlight Hero (ID)"}</span>
                  {isOverride(activeHeroHighlight, profile.heroHighlight) && (
                    <span className="admin-field__badge">Override</span>
                  )}
                </span>
                <input
                  className="admin-input"
                  placeholder={profile.heroHighlight}
                  value={activeHeroHighlight}
                  onChange={(e) =>
                    setProfile(
                      isEn
                        ? { ...profile, enHeroHighlight: e.target.value }
                        : { ...profile, idHeroHighlight: e.target.value },
                    )
                  }
                />
              </label>
              <label className="admin-field admin-field--full">
                <span className="admin-field__label-row">
                  <span>{isEn ? "Deskripsi Hero (EN)" : "Deskripsi Hero (ID)"}</span>
                  {isOverride(activeHeroDescription, profile.heroDescription) && (
                    <span className="admin-field__badge">Override</span>
                  )}
                </span>
                <textarea
                  className="admin-input"
                  rows={3}
                  placeholder={profile.heroDescription}
                  value={activeHeroDescription}
                  onChange={(e) =>
                    setProfile(
                      isEn
                        ? { ...profile, enHeroDescription: e.target.value }
                        : { ...profile, idHeroDescription: e.target.value },
                    )
                  }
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
                      : "Default 2D N"}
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
                {avatarBroken ? (
                  <div className="profile-avatar-preview__monogram" aria-hidden="true">
                    <span>URL foto gagal dimuat</span>
                  </div>
                ) : (
                  <div className="profile-avatar-preview__anatomy" aria-hidden="true">
                    <HeroNAnatomy
                      active={hasAvatar && previewReveal}
                      hasPhoto={hasAvatar}
                    />
                  </div>
                )}
                {!hasAvatar && !avatarBroken && (
                  <span className="profile-avatar-preview__caption">
                    Ilustrasi teknis 2D <code>N</code>
                  </span>
                )}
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
                  publik. Saat kosong, tampil ilustrasi teknis 2D <code>N</code>. Saat
                  foto diisi, foto terungkap lewat efek <strong>pixel mosaic &amp; idle auto-peek</strong> (serta hover/fokus).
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
              <span className="admin-field__label-row">
                <span>
                  {isEn
                    ? "Status Chips · EN (pisahkan koma)"
                    : "Status Chips · ID (pisahkan koma)"}
                </span>
                {isOverride(activeStatusesText, profile.statusesText) && (
                  <span className="admin-field__badge">Override</span>
                )}
              </span>
              <input
                className="admin-input"
                placeholder={profile.statusesText}
                value={activeStatusesText}
                onChange={(e) =>
                  setProfile(
                    isEn
                      ? { ...profile, enStatusesText: e.target.value }
                      : { ...profile, idStatusesText: e.target.value },
                  )
                }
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
              <span className="admin-field__label-row">
                <span>
                  {isEn
                    ? "Deskripsi Tentang Saya · EN (About)"
                    : "Deskripsi Tentang Saya · ID (About)"}
                </span>
                {isOverride(activeAboutText, profile.aboutText) && (
                  <span className="admin-field__badge">Override</span>
                )}
              </span>
              <textarea
                className="admin-input"
                rows={3}
                placeholder={profile.aboutText}
                value={activeAboutText}
                onChange={(e) =>
                  setProfile(
                    isEn
                      ? { ...profile, enAboutText: e.target.value }
                      : { ...profile, idAboutText: e.target.value },
                  )
                }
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
                placeholder="https://github.com/username"
                value={profile.githubUrl}
                onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
              />
              {githubIsPlaceholder && (
                <small className="admin-field__hint email-hint-warning">
                  Masih kosong atau placeholder root — ikon GitHub disembunyikan di Hero &amp; Footer sampai URL profil lengkap diisi.
                </small>
              )}
            </label>
            <label className="admin-field">
              <span>URL LinkedIn</span>
              <input
                className="admin-input"
                placeholder="https://linkedin.com/in/username"
                value={profile.linkedinUrl}
                onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
              />
              {linkedinIsPlaceholder && (
                <small className="admin-field__hint email-hint-warning">
                  Masih kosong atau placeholder root — ikon LinkedIn disembunyikan di Hero &amp; Footer sampai URL profil lengkap diisi.
                </small>
              )}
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
