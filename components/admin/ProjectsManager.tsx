"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { sanitizePosterOffsetSeconds } from "../../lib/admin-validation";
import {
  getProjectContextLabel,
  getProjectStageLabel,
  hasPartnerContext,
} from "../../lib/i18n";
import type { ContentLocale } from "../../lib/i18n-content";
import {
  getCloudinaryDefaultPosterOffset,
  getCloudinaryPosterUrl,
  getCoverMediaType,
  isVideoMediaUrl,
} from "../../lib/media";
import type { PortfolioProject } from "../../lib/portfolio-repository";
import type {
  ProjectCategory,
  ProjectContext,
  ProjectDevelopmentStage,
} from "../../types/portfolio";
import { ProjectCoverMedia } from "../ui/ProjectCoverMedia";
import { ProjectPlaceholderCover } from "../ui/ProjectPlaceholderCover";
import { LocaleTabs } from "./LocaleTabs";

type ProjectsManagerProps = {
  initialProjects: PortfolioProject[];
  source: "d1" | "fallback";
};

type FormState = {
  id: number | null;
  title: string;
  slug: string;
  category: ProjectCategory;
  year: string;
  description: string;
  technologies: string;
  repositoryUrl: string;
  liveDemoUrl: string;
  coverImageUrl: string;
  posterOffsetSeconds: string;
  caseStudyRole: string;
  caseStudyChallenge: string;
  caseStudySolution: string;
  projectContext: ProjectContext;
  partnerName: string;
  partnerUrl: string;
  gallery: string;
  visual: PortfolioProject["visual"];
  developmentStage: ProjectDevelopmentStage;
  featured: boolean;
  status: "draft" | "published";
  sortOrder: number;
  enDescription: string;
  enRole: string;
  enChallenge: string;
  enSolution: string;
  enPartnerName: string;
  idDescription: string;
  idRole: string;
  idChallenge: string;
  idSolution: string;
  idPartnerName: string;
};

const emptyForm: FormState = {
  id: null,
  title: "",
  slug: "",
  category: "Game",
  year: String(new Date().getFullYear()),
  description: "",
  technologies: "",
  repositoryUrl: "",
  liveDemoUrl: "",
  coverImageUrl: "",
  posterOffsetSeconds: "",
  caseStudyRole: "",
  caseStudyChallenge: "",
  caseStudySolution: "",
  projectContext: "",
  partnerName: "",
  partnerUrl: "",
  gallery: "",
  visual: "interface",
  developmentStage: "completed",
  featured: false,
  status: "draft",
  sortOrder: 0,
  enDescription: "",
  enRole: "",
  enChallenge: "",
  enSolution: "",
  enPartnerName: "",
  idDescription: "",
  idRole: "",
  idChallenge: "",
  idSolution: "",
  idPartnerName: "",
};

function strVal(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isOverride(localizedValue: string, baseValue: string): boolean {
  const a = localizedValue.trim();
  const b = baseValue.trim();
  return Boolean(a && a !== b);
}

function mediaTypeLabel(url?: string | null): "VIDEO" | "IMAGE" | "PLACEHOLDER" {
  const type = getCoverMediaType(url);
  if (type === "video") return "VIDEO";
  if (type === "image") return "IMAGE";
  return "PLACEHOLDER";
}

function toFormState(project: PortfolioProject): FormState {
  const partnerActive = hasPartnerContext(project.projectContext);
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    category: project.category,
    year: project.year,
    description: project.description,
    technologies: project.technologies.join(", "),
    repositoryUrl: project.repositoryUrl === "#" ? "" : project.repositoryUrl,
    liveDemoUrl: project.liveDemoUrl === "#" ? "" : project.liveDemoUrl,
    coverImageUrl: project.coverImageUrl ?? "",
    posterOffsetSeconds:
      project.posterOffsetSeconds !== null && project.posterOffsetSeconds !== undefined
        ? String(project.posterOffsetSeconds)
        : "",
    caseStudyRole: project.caseStudyRole,
    caseStudyChallenge: project.caseStudyChallenge,
    caseStudySolution: project.caseStudySolution,
    projectContext: project.projectContext,
    partnerName: partnerActive ? project.partnerName : "",
    partnerUrl: partnerActive ? project.partnerUrl : "",
    gallery: project.gallery.join(", "),
    visual: project.visual,
    developmentStage: project.developmentStage ?? "completed",
    featured: project.featured,
    status: project.status,
    sortOrder: project.sortOrder,
    enDescription: strVal(project.translations?.en?.description),
    enRole: strVal(project.translations?.en?.caseStudyRole),
    enChallenge: strVal(project.translations?.en?.caseStudyChallenge),
    enSolution: strVal(project.translations?.en?.caseStudySolution),
    enPartnerName: partnerActive ? strVal(project.translations?.en?.partnerName) : "",
    idDescription: strVal(project.translations?.id?.description),
    idRole: strVal(project.translations?.id?.caseStudyRole),
    idChallenge: strVal(project.translations?.id?.caseStudyChallenge),
    idSolution: strVal(project.translations?.id?.caseStudySolution),
    idPartnerName: partnerActive ? strVal(project.translations?.id?.partnerName) : "",
  };
}

export function ProjectsManager({ initialProjects, source }: ProjectsManagerProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>(initialProjects);
  const [form, setForm] = useState<FormState | null>(null);
  const [activeLocale, setActiveLocale] = useState<ContentLocale>("id");
  const [previewBroken, setPreviewBroken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const isEn = activeLocale === "en";
  const otherFeatured = form
    ? projects.find((item) => item.featured && item.id !== form.id) ?? null
    : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    const syncedDescription =
      form.idDescription.trim() || form.enDescription.trim() || form.description.trim();
    if (!syncedDescription) {
      setFeedback({
        type: "error",
        text: "Deskripsi wajib diisi minimal pada tab EN atau ID.",
      });
      return;
    }

    const offsetRaw = form.posterOffsetSeconds.trim();
    const parsedOffset =
      offsetRaw === "" ? null : sanitizePosterOffsetSeconds(offsetRaw);
    if (offsetRaw !== "" && parsedOffset === null) {
      setFeedback({
        type: "error",
        text: "Detik poster video harus berupa angka bulat antara 0 sampai 600.",
      });
      return;
    }

    const keepPartner = hasPartnerContext(form.projectContext);
    setSaving(true);
    setFeedback(null);

    const payload = {
      title: form.title,
      slug: form.slug,
      category: form.category,
      year: form.year,
      description: syncedDescription,
      technologies: form.technologies,
      repositoryUrl: form.repositoryUrl,
      liveDemoUrl: form.liveDemoUrl,
      coverImageUrl: form.coverImageUrl,
      posterOffsetSeconds: parsedOffset,
      caseStudyRole:
        form.idRole.trim() || form.enRole.trim() || form.caseStudyRole.trim(),
      caseStudyChallenge:
        form.idChallenge.trim() || form.enChallenge.trim() || form.caseStudyChallenge.trim(),
      caseStudySolution:
        form.idSolution.trim() || form.enSolution.trim() || form.caseStudySolution.trim(),
      projectContext: form.projectContext,
      partnerName: keepPartner
        ? form.idPartnerName.trim() || form.enPartnerName.trim() || form.partnerName.trim()
        : "",
      partnerUrl: keepPartner ? form.partnerUrl : "",
      gallery: form.gallery,
      visual: form.visual,
      developmentStage: form.developmentStage,
      featured: form.featured,
      status: form.status,
      sortOrder: Number(form.sortOrder) || 0,
      translations: {
        en: {
          description: form.enDescription,
          caseStudyRole: form.enRole,
          caseStudyChallenge: form.enChallenge,
          caseStudySolution: form.enSolution,
          partnerName: keepPartner ? form.enPartnerName : "",
        },
        id: {
          description: form.idDescription,
          caseStudyRole: form.idRole,
          caseStudyChallenge: form.idChallenge,
          caseStudySolution: form.idSolution,
          partnerName: keepPartner ? form.idPartnerName : "",
        },
      },
    };

    try {
      const endpoint = form.id ? `/api/admin/projects/${form.id}` : "/api/admin/projects";
      const method = form.id ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { project?: PortfolioProject; error?: string };
      if (!response.ok || !data.project) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan proyek." });
        return;
      }

      const saved = data.project;
      setProjects((current) => {
        const normalized = saved.featured
          ? current.map((item) =>
              item.id === saved.id ? item : { ...item, featured: false },
            )
          : current;
        const next = form.id
          ? normalized.map((item) => (item.id === saved.id ? saved : item))
          : [...normalized, saved];
        return [...next].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      });
      setForm(null);
      setPreviewBroken(false);
      setFeedback({ type: "ok", text: form.id ? "Proyek diperbarui." : "Proyek ditambahkan." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan proyek." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: PortfolioProject) {
    if (!window.confirm(`Hapus proyek "${project.title}"?`)) return;
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menghapus proyek." });
        return;
      }
      setProjects((current) => current.filter((item) => item.id !== project.id));
      setFeedback({ type: "ok", text: `Proyek "${project.title}" dihapus.` });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menghapus proyek." });
    }
  }

  const trimmedCoverUrl = form?.coverImageUrl.trim() ?? "";
  const coverMediaType = mediaTypeLabel(trimmedCoverUrl);
  const coverIsVideo = isVideoMediaUrl(trimmedCoverUrl);
  const previewOffset =
    form && form.posterOffsetSeconds.trim() !== ""
      ? sanitizePosterOffsetSeconds(form.posterOffsetSeconds)
      : null;
  const posterPreviewUrl =
    coverIsVideo ? getCloudinaryPosterUrl(trimmedCoverUrl, previewOffset) : null;
  const defaultOffsetSeconds = coverIsVideo
    ? getCloudinaryDefaultPosterOffset(trimmedCoverUrl)
    : 0;
  const effectiveOffsetLabel =
    previewOffset !== null ? `so_${previewOffset}` : `so_${defaultOffsetSeconds}`;

  return (
    <div className="admin-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Content Management</p>
          <h1>Kelola Proyek</h1>
          <p className="admin-shell__meta">
            Sumber data: <strong>{source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>
        <button
          type="button"
          className="button button--primary"
          onClick={() => {
            setPreviewBroken(false);
            setForm({ ...emptyForm, sortOrder: projects.length });
          }}
        >
          <Plus size={16} aria-hidden="true" /> Tambah Proyek
        </button>
      </div>

      {source === "fallback" && (
        <div className="admin-alert admin-alert--warning">
          Saat ini data tampil dari fallback lokal karena D1 belum dimigrasi/seed. Jalankan migrasi SQL untuk menyimpan perubahan.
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

      {form && (
        <form className="admin-panel" onSubmit={handleSubmit}>
          <div className="admin-panel__header">
            <h2>{form.id ? "Edit Proyek" : "Proyek Baru"}</h2>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => {
                setPreviewBroken(false);
                setForm(null);
              }}
            >
              Batal
            </button>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Judul *</span>
              <input
                className="admin-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>
            <label className="admin-field">
              <span>Slug (opsional)</span>
              <input
                className="admin-input"
                placeholder="otomatis-dari-judul"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>Kategori</span>
              <select
                className="admin-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}
              >
                <option value="Game">Game</option>
                <option value="UI/UX">UI/UX</option>
                <option value="AI">AI</option>
                <option value="Frontend">Frontend</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Status Publikasi</span>
              <select
                className="admin-input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as "draft" | "published" })}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Status Pengembangan</span>
              <select
                className="admin-input"
                value={form.developmentStage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    developmentStage: e.target.value as ProjectDevelopmentStage,
                  })
                }
              >
                <option value="completed">Selesai (Completed)</option>
                <option value="in_development">Sedang Dikembangkan (In Development)</option>
                <option value="prototype">Prototipe (Prototype)</option>
              </select>
              <small className="admin-field__hint">
                Ditampilkan pada label status di bagian Featured Project.
              </small>
            </label>
            <label className="admin-field">
              <span>Tahun</span>
              <input
                className="admin-input"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>Urutan Tampil</span>
              <input
                type="number"
                className="admin-input"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              />
            </label>
            <label className="admin-field">
              <span>Visual Placeholder</span>
              <select
                className="admin-input"
                value={form.visual}
                onChange={(e) =>
                  setForm({ ...form, visual: e.target.value as PortfolioProject["visual"] })
                }
              >
                <option value="terrain">terrain</option>
                <option value="wireframe">wireframe</option>
                <option value="network">network</option>
                <option value="interface">interface</option>
              </select>
              <small className="admin-field__hint">
                Catatan: saat Cover Media URL kosong, tampilan fallback saat ini mengikuti <strong>Kategori</strong> proyek.
              </small>
            </label>
            <label className="admin-field admin-field--full">
              <span>Teknologi (pisahkan dengan koma)</span>
              <input
                className="admin-input"
                placeholder="Unity, C#, Game Design"
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>URL Repository</span>
              <input
                className="admin-input"
                placeholder="https://github.com/..."
                value={form.repositoryUrl}
                onChange={(e) => setForm({ ...form, repositoryUrl: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>URL Live Demo</span>
              <input
                className="admin-input"
                placeholder="https://..."
                value={form.liveDemoUrl}
                onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
              />
            </label>
            <label className="admin-field admin-field--full">
              <span>Cover Media URL (gambar atau video Cloudinary)</span>
              <input
                className="admin-input"
                placeholder="/images/nama-proyek.png atau https://res.cloudinary.com/.../video/upload/..."
                value={form.coverImageUrl}
                onChange={(e) => {
                  setPreviewBroken(false);
                  setForm({ ...form, coverImageUrl: e.target.value });
                }}
              />
              <small className="admin-field__hint">
                Rekomendasi rasio <strong>16:9</strong> — Featured memakai <code>contain</code>, Grid memakai <code>cover</code> (1.8), dan Timeline memakai poster (<code>~1.42:1</code>). Simpan gambar di <code>public/images/</code> atau gunakan URL video Cloudinary (<code>.mp4</code>/<code>.webm</code>).
              </small>
            </label>
            <label className="admin-field">
              <span>Detik Poster Video (Cloudinary, opsional)</span>
              <input
                type="number"
                min={0}
                max={600}
                step={1}
                className="admin-input"
                placeholder={coverIsVideo ? `otomatis (${defaultOffsetSeconds})` : "0–600"}
                value={form.posterOffsetSeconds}
                onChange={(e) => setForm({ ...form, posterOffsetSeconds: e.target.value })}
              />
              <small className="admin-field__hint">
                {coverIsVideo
                  ? `Angka bulat 0–600 detik. Kosong = otomatis (${effectiveOffsetLabel}).`
                  : "Berlaku untuk URL video Cloudinary (kosongkan bila memakai gambar/placeholder)."}
              </small>
            </label>
            <div className="admin-field admin-field--full admin-media-preview">
              <div className="admin-media-preview__head">
                <strong>Preview Cover</strong>
                <span className="admin-pill">
                  {coverMediaType}
                  {coverIsVideo && posterPreviewUrl ? ` · ${effectiveOffsetLabel}` : ""}
                </span>
              </div>
              <div className="admin-media-preview__grid">
                <div className="admin-media-preview__item">
                  <div className="admin-media-preview__frame">
                    {trimmedCoverUrl && !previewBroken ? (
                      coverIsVideo ? (
                        <ProjectCoverMedia
                          src={trimmedCoverUrl}
                          alt={form.title || "Preview cover"}
                          fit="contain"
                          posterOffsetSeconds={previewOffset}
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={trimmedCoverUrl}
                          alt={form.title || "Preview cover"}
                          onError={() => setPreviewBroken(true)}
                        />
                      )
                    ) : (
                      <ProjectPlaceholderCover
                        title={form.title || "Preview Proyek"}
                        category={form.category}
                        year={form.year}
                        slug={form.slug || "preview"}
                        variant="compact"
                      />
                    )}
                  </div>
                  <small>
                    {trimmedCoverUrl
                      ? coverIsVideo
                        ? "Video Preview (16:9 contain)"
                        : "Image Preview (16:9 contain)"
                      : "Placeholder Fallback (mengikuti Kategori)"}
                  </small>
                </div>
                {coverIsVideo && posterPreviewUrl && (
                  <div className="admin-media-preview__item">
                    <div className="admin-media-preview__frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={posterPreviewUrl}
                        alt={`Poster frame ${effectiveOffsetLabel}`}
                        onError={() => setPreviewBroken(true)}
                      />
                    </div>
                    <small>Poster Cloudinary ({effectiveOffsetLabel})</small>
                  </div>
                )}
              </div>
              {previewBroken && (
                <p className="admin-media-preview__error">
                  URL cover atau poster gagal dimuat. Periksa kembali path/URL media di atas.
                </p>
              )}
            </div>
            <label className="admin-field">
              <span>Konteks Proyek (opsional)</span>
              <select
                className="admin-input"
                value={form.projectContext}
                onChange={(e) => {
                  const nextContext = e.target.value as ProjectContext;
                  const keepPartner = hasPartnerContext(nextContext);
                  setForm({
                    ...form,
                    projectContext: nextContext,
                    ...(keepPartner
                      ? {}
                      : {
                          partnerName: "",
                          partnerUrl: "",
                          enPartnerName: "",
                          idPartnerName: "",
                        }),
                  });
                }}
              >
                <option value="">Kosong / Tidak ditampilkan</option>
                <option value="independent">Mandiri</option>
                <option value="internship">Magang</option>
                <option value="collaboration">Kerjasama</option>
              </select>
            </label>
            {hasPartnerContext(form.projectContext) && (
              <label className="admin-field">
                <span>URL Mitra (opsional)</span>
                <input
                  className="admin-input"
                  placeholder="https://contoh-mitra.com"
                  value={form.partnerUrl}
                  onChange={(e) => setForm({ ...form, partnerUrl: e.target.value })}
                />
                <small className="admin-field__hint">
                  Hanya tampil sebagai tautan jika Nama Mitra juga diisi.
                </small>
              </label>
            )}
            <label className="admin-field admin-field--full">
              <span>URL Galeri (pisahkan koma)</span>
              <input
                className="admin-input"
                placeholder="/images/shot1.png, https://..."
                value={form.gallery}
                onChange={(e) => setForm({ ...form, gallery: e.target.value })}
              />
              <small className="admin-field__hint">
                Upload R2 nonaktif — gunakan <code>/images/shot1.png</code> (folder <code>public/images/</code>) atau URL HTTPS publik.
              </small>
            </label>
            <div className="admin-field admin-field--full">
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Tampilkan sebagai Featured Project di halaman utama</span>
              </label>
              <small className="admin-field__hint">
                {otherFeatured
                  ? `Maksimal 1 proyek unggulan aktif. Mencentang opsi ini akan menggantikan "${otherFeatured.title}".`
                  : "Maksimal 1 proyek unggulan aktif ditampilkan di halaman utama."}
              </small>
            </div>

            <div className="admin-field admin-field--full">
              <LocaleTabs
                activeLocale={activeLocale}
                onChange={setActiveLocale}
                enStatus={form.enDescription.trim() ? "Terisi" : "Fallback"}
                idStatus={form.idDescription.trim() ? "Terisi" : "Fallback"}
                note="Tab aktif langsung mengedit teks EN/ID yang tampil di situs publik tanpa menghapus bahasa lainnya. Kosongkan field untuk fallback ke teks utama."
              />
            </div>

            <label className="admin-field admin-field--full">
              <span className="admin-field__label-row">
                <span>{isEn ? "Description · EN *" : "Deskripsi · ID *"}</span>
                {isOverride(isEn ? form.enDescription : form.idDescription, form.description) && (
                  <span className="admin-field__badge">Override</span>
                )}
              </span>
              <textarea
                className="admin-input"
                rows={3}
                placeholder={form.description}
                value={isEn ? form.enDescription : form.idDescription}
                onChange={(e) =>
                  setForm(
                    isEn
                      ? { ...form, enDescription: e.target.value }
                      : { ...form, idDescription: e.target.value },
                  )
                }
              />
            </label>
            <label className="admin-field">
              <span className="admin-field__label-row">
                <span>{isEn ? "Role · EN (Case Study)" : "Peran · ID (Studi Kasus)"}</span>
                {isOverride(isEn ? form.enRole : form.idRole, form.caseStudyRole) && (
                  <span className="admin-field__badge">Override</span>
                )}
              </span>
              <input
                className="admin-input"
                placeholder={form.caseStudyRole || "Game Developer & Designer"}
                value={isEn ? form.enRole : form.idRole}
                onChange={(e) =>
                  setForm(
                    isEn
                      ? { ...form, enRole: e.target.value }
                      : { ...form, idRole: e.target.value },
                  )
                }
              />
            </label>
            {hasPartnerContext(form.projectContext) && (
              <label className="admin-field">
                <span className="admin-field__label-row">
                  <span>{isEn ? "Partner Name · EN (opsional)" : "Nama Mitra · ID (opsional)"}</span>
                  {isOverride(
                    isEn ? form.enPartnerName : form.idPartnerName,
                    form.partnerName,
                  ) && <span className="admin-field__badge">Override</span>}
                </span>
                <input
                  className="admin-input"
                  placeholder={form.partnerName || "Contoh: PT Ranata Digital"}
                  value={isEn ? form.enPartnerName : form.idPartnerName}
                  onChange={(e) =>
                    setForm(
                      isEn
                        ? { ...form, enPartnerName: e.target.value }
                        : { ...form, idPartnerName: e.target.value },
                    )
                  }
                />
              </label>
            )}
            <label className="admin-field admin-field--full">
              <span className="admin-field__label-row">
                <span>{isEn ? "Challenge · EN (Case Study)" : "Tantangan · ID (Studi Kasus)"}</span>
                {isOverride(
                  isEn ? form.enChallenge : form.idChallenge,
                  form.caseStudyChallenge,
                ) && <span className="admin-field__badge">Override</span>}
              </span>
              <textarea
                className="admin-input"
                rows={2}
                placeholder={form.caseStudyChallenge}
                value={isEn ? form.enChallenge : form.idChallenge}
                onChange={(e) =>
                  setForm(
                    isEn
                      ? { ...form, enChallenge: e.target.value }
                      : { ...form, idChallenge: e.target.value },
                  )
                }
              />
            </label>
            <label className="admin-field admin-field--full">
              <span className="admin-field__label-row">
                <span>{isEn ? "Solution · EN (Case Study)" : "Solusi · ID (Studi Kasus)"}</span>
                {isOverride(
                  isEn ? form.enSolution : form.idSolution,
                  form.caseStudySolution,
                ) && <span className="admin-field__badge">Override</span>}
              </span>
              <textarea
                className="admin-input"
                rows={2}
                placeholder={form.caseStudySolution}
                value={isEn ? form.enSolution : form.idSolution}
                onChange={(e) =>
                  setForm(
                    isEn
                      ? { ...form, enSolution: e.target.value }
                      : { ...form, idSolution: e.target.value },
                  )
                }
              />
            </label>
          </div>

          <div className="admin-panel__actions">
            <button type="submit" className="button button--primary" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Proyek"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {projects.map((project) => (
          <article key={project.id} className="admin-row-card">
            <div className="admin-row-card__body">
              <div className="admin-row-card__meta">
                <span className="admin-pill">{project.category}</span>
                <span className="admin-pill">{mediaTypeLabel(project.coverImageUrl)}</span>
                <span className="admin-pill">
                  {getProjectStageLabel(project.developmentStage, "id")}
                </span>
                {project.projectContext && (
                  <span className="admin-pill">
                    {getProjectContextLabel(project.projectContext, "id")}
                  </span>
                )}
                <span className={`admin-pill ${project.status === "published" ? "is-live" : "is-draft"}`}>
                  {project.status}
                </span>
                {project.featured && (
                  <span className="admin-pill is-featured">
                    <Star size={12} aria-hidden="true" /> Featured
                  </span>
                )}
                <span className="admin-row-card__year">{project.year}</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
            </div>
            <div className="admin-row-card__actions">
              <a
                className="button button--secondary"
                href={`/projects/${project.slug}`}
                target="_blank"
                rel="noreferrer"
                title={`Lihat halaman proyek ${project.title}`}
              >
                <ArrowUpRight size={15} aria-hidden="true" /> Lihat
              </a>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => {
                  setPreviewBroken(false);
                  setForm(toFormState(project));
                }}
              >
                <Pencil size={15} aria-hidden="true" /> Edit
              </button>
              <button
                type="button"
                className="button button--secondary admin-btn-danger"
                onClick={() => void handleDelete(project)}
              >
                <Trash2 size={15} aria-hidden="true" /> Hapus
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
