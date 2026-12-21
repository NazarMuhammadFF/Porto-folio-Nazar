"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import type { PortfolioProject } from "../../lib/portfolio-repository";
import { getProjectContextLabel, hasPartnerContext } from "../../lib/i18n";
import type { ProjectCategory, ProjectContext } from "../../types/portfolio";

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
  caseStudyRole: string;
  caseStudyChallenge: string;
  caseStudySolution: string;
  projectContext: ProjectContext;
  partnerName: string;
  partnerUrl: string;
  gallery: string;
  visual: PortfolioProject["visual"];
  featured: boolean;
  status: "draft" | "published";
  sortOrder: number;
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
  caseStudyRole: "",
  caseStudyChallenge: "",
  caseStudySolution: "",
  projectContext: "",
  partnerName: "",
  partnerUrl: "",
  gallery: "",
  visual: "interface",
  featured: false,
  status: "draft",
  sortOrder: 0,
};

function toFormState(project: PortfolioProject): FormState {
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
    caseStudyRole: project.caseStudyRole,
    caseStudyChallenge: project.caseStudyChallenge,
    caseStudySolution: project.caseStudySolution,
    projectContext: project.projectContext,
    partnerName: project.partnerName,
    partnerUrl: project.partnerUrl,
    gallery: project.gallery.join(", "),
    visual: project.visual,
    featured: project.featured,
    status: project.status,
    sortOrder: project.sortOrder,
  };
}

export function ProjectsManager({ initialProjects, source }: ProjectsManagerProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>(initialProjects);
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setFeedback(null);

    const payload = {
      title: form.title,
      slug: form.slug,
      category: form.category,
      year: form.year,
      description: form.description,
      technologies: form.technologies,
      repositoryUrl: form.repositoryUrl,
      liveDemoUrl: form.liveDemoUrl,
      coverImageUrl: form.coverImageUrl,
      caseStudyRole: form.caseStudyRole,
      caseStudyChallenge: form.caseStudyChallenge,
      caseStudySolution: form.caseStudySolution,
      projectContext: form.projectContext,
      partnerName: form.partnerName,
      partnerUrl: form.partnerUrl,
      gallery: form.gallery,
      visual: form.visual,
      featured: form.featured,
      status: form.status,
      sortOrder: Number(form.sortOrder) || 0,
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
        const next = form.id
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [...current, saved];
        return [...next].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      });
      setForm(null);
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
          onClick={() => setForm({ ...emptyForm, sortOrder: projects.length })}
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
        <div className={`admin-alert ${feedback.type === "error" ? "admin-alert--error" : "admin-alert--ok"}`} role="status">
          {feedback.text}
        </div>
      )}

      {form && (
        <form className="admin-panel" onSubmit={handleSubmit}>
          <div className="admin-panel__header">
            <h2>{form.id ? "Edit Proyek" : "Proyek Baru"}</h2>
            <button type="button" className="button button--secondary" onClick={() => setForm(null)}>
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
              <span>Status</span>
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
            <label className="admin-field admin-field--full">
              <span>Deskripsi *</span>
              <textarea
                className="admin-input"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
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
            </label>
            <label className="admin-field">
              <span>Cover Image URL (public/images atau URL luar)</span>
              <input
                className="admin-input"
                placeholder="/images/farm-beware.png"
                value={form.coverImageUrl}
                onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
              />
              <small className="admin-field__hint">
                Taruh file gambar di <code>public/images/</code> lalu isi <code>/images/nama-file.png</code>.
              </small>
            </label>
            <label className="admin-field">
              <span>Peran (Studi Kasus)</span>
              <input
                className="admin-input"
                placeholder="Game Developer & Designer"
                value={form.caseStudyRole}
                onChange={(e) => setForm({ ...form, caseStudyRole: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>Konteks Proyek (opsional)</span>
              <select
                className="admin-input"
                value={form.projectContext}
                onChange={(e) =>
                  setForm({ ...form, projectContext: e.target.value as ProjectContext })
                }
              >
                <option value="">Kosong / Tidak ditampilkan</option>
                <option value="independent">Mandiri</option>
                <option value="internship">Magang</option>
                <option value="collaboration">Kerjasama</option>
              </select>
            </label>
            {hasPartnerContext(form.projectContext) && (
              <>
                <label className="admin-field">
                  <span>Nama Instansi / Mitra (opsional)</span>
                  <input
                    className="admin-input"
                    placeholder="Contoh: PT Ranata Digital"
                    value={form.partnerName}
                    onChange={(e) => setForm({ ...form, partnerName: e.target.value })}
                  />
                </label>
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
              </>
            )}
            <label className="admin-field">
              <span>URL Galeri (pisahkan koma)</span>
              <input
                className="admin-input"
                placeholder="/api/media/projects/shot1.png, ..."
                value={form.gallery}
                onChange={(e) => setForm({ ...form, gallery: e.target.value })}
              />
            </label>
            <label className="admin-field admin-field--full">
              <span>Tantangan (Studi Kasus)</span>
              <textarea
                className="admin-input"
                rows={2}
                value={form.caseStudyChallenge}
                onChange={(e) => setForm({ ...form, caseStudyChallenge: e.target.value })}
              />
            </label>
            <label className="admin-field admin-field--full">
              <span>Solusi (Studi Kasus)</span>
              <textarea
                className="admin-input"
                rows={2}
                value={form.caseStudySolution}
                onChange={(e) => setForm({ ...form, caseStudySolution: e.target.value })}
              />
            </label>
            <label className="admin-checkbox admin-field--full">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Tampilkan sebagai Featured Project di halaman utama</span>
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
              <button
                type="button"
                className="button button--secondary"
                onClick={() => setForm(toFormState(project))}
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
