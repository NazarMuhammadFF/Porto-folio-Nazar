"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { getTimelineKindLabel } from "../../lib/i18n";
import type { ContentLocale } from "../../lib/i18n-content";
import type { TimelineItem, TimelineItemKind } from "../../types/portfolio";
import { LocaleTabs } from "./LocaleTabs";

type TimelineManagerProps = {
  initialItems: TimelineItem[];
  source: "d1" | "fallback";
};

type FormState = {
  id: number | null;
  year: string;
  kind: TimelineItemKind;
  title: string;
  organization: string;
  description: string;
  previewImageUrl: string;
  linkUrl: string;
  sortOrder: number;
  enTitle: string;
  enOrganization: string;
  enDescription: string;
  idTitle: string;
  idOrganization: string;
  idDescription: string;
};

const emptyForm: FormState = {
  id: null,
  year: String(new Date().getFullYear()),
  kind: "achievement",
  title: "",
  organization: "",
  description: "",
  previewImageUrl: "",
  linkUrl: "",
  sortOrder: 0,
  enTitle: "",
  enOrganization: "",
  enDescription: "",
  idTitle: "",
  idOrganization: "",
  idDescription: "",
};

function strVal(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isOverride(localizedValue: string, baseValue: string): boolean {
  const a = localizedValue.trim();
  const b = baseValue.trim();
  return Boolean(a && a !== b);
}

function toFormState(item: TimelineItem): FormState {
  return {
    id: item.id,
    year: item.year,
    kind: item.kind,
    title: item.title,
    organization: item.organization,
    description: item.description,
    previewImageUrl: item.previewImageUrl ?? "",
    linkUrl: item.linkUrl,
    sortOrder: item.sortOrder,
    enTitle: strVal(item.translations?.en?.title),
    enOrganization: strVal(item.translations?.en?.organization),
    enDescription: strVal(item.translations?.en?.description),
    idTitle: strVal(item.translations?.id?.title),
    idOrganization: strVal(item.translations?.id?.organization),
    idDescription: strVal(item.translations?.id?.description),
  };
}

function compareYearsDesc(yearA: string, yearB: string): number {
  const numA = Number.parseInt(yearA, 10);
  const numB = Number.parseInt(yearB, 10);
  if (Number.isFinite(numA) && Number.isFinite(numB) && numA !== numB) {
    return numB - numA;
  }
  return yearB.localeCompare(yearA);
}

function sortTimelineItems(list: TimelineItem[]): TimelineItem[] {
  return [...list].sort(
    (a, b) => compareYearsDesc(a.year, b.year) || a.sortOrder - b.sortOrder || a.id - b.id,
  );
}

export function TimelineManager({ initialItems, source }: TimelineManagerProps) {
  const [items, setItems] = useState<TimelineItem[]>(() => sortTimelineItems(initialItems));
  const [form, setForm] = useState<FormState | null>(null);
  const [activeLocale, setActiveLocale] = useState<ContentLocale>("id");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const isEn = activeLocale === "en";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    const syncedTitle = form.idTitle.trim() || form.enTitle.trim() || form.title.trim();
    if (!syncedTitle) {
      setFeedback({
        type: "error",
        text: "Judul wajib diisi minimal pada tab EN atau ID.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const payload = {
      year: form.year,
      kind: form.kind,
      title: syncedTitle,
      organization:
        form.idOrganization.trim() ||
        form.enOrganization.trim() ||
        form.organization.trim(),
      description:
        form.idDescription.trim() ||
        form.enDescription.trim() ||
        form.description.trim(),
      previewImageUrl: form.previewImageUrl,
      linkUrl: form.linkUrl,
      sortOrder: Number(form.sortOrder) || 0,
      translations: {
        en: {
          title: form.enTitle,
          organization: form.enOrganization,
          description: form.enDescription,
        },
        id: {
          title: form.idTitle,
          organization: form.idOrganization,
          description: form.idDescription,
        },
      },
    };

    try {
      const endpoint = form.id ? `/api/admin/timeline/${form.id}` : "/api/admin/timeline";
      const method = form.id ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { item?: TimelineItem; error?: string };
      if (!response.ok || !data.item) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menyimpan item timeline." });
        return;
      }

      const saved = data.item;
      setItems((current) => {
        const next = form.id
          ? current.map((entry) => (entry.id === saved.id ? saved : entry))
          : [...current, saved];
        return sortTimelineItems(next);
      });
      setForm(null);
      setFeedback({ type: "ok", text: form.id ? "Item timeline diperbarui." : "Item timeline ditambahkan." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan item timeline." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: TimelineItem) {
    if (!window.confirm(`Hapus item "${item.title}" (${item.year})?`)) return;
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/timeline/${item.id}`, { method: "DELETE" });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menghapus item timeline." });
        return;
      }
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      setFeedback({ type: "ok", text: `Item "${item.title}" dihapus.` });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menghapus item timeline." });
    }
  }

  return (
    <div className="admin-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Content Management</p>
          <h1>Kelola Timeline Karir</h1>
          <p className="admin-shell__meta">
            Proyek terpublikasi otomatis muncul di timeline sesuai tahunnya. Gunakan halaman ini untuk menambah pengalaman, pencapaian, sertifikasi, dan pendidikan. Sumber data:{" "}
            <strong>{source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>
        <button
          type="button"
          className="button button--primary"
          onClick={() => setForm({ ...emptyForm, sortOrder: items.length })}
        >
          <Plus size={16} aria-hidden="true" /> Tambah Item
        </button>
      </div>

      {source === "fallback" && (
        <div className="admin-alert admin-alert--warning">
          Saat ini data tampil dari fallback lokal karena D1 belum dimigrasi/seed. Jalankan migrasi SQL terbaru untuk menyimpan perubahan.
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
            <h2>{form.id ? "Edit Item Timeline" : "Item Timeline Baru"}</h2>
            <button type="button" className="button button--secondary" onClick={() => setForm(null)}>
              Batal
            </button>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Tahun *</span>
              <input
                className="admin-input"
                placeholder="2026"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                required
              />
            </label>
            <label className="admin-field">
              <span>Jenis</span>
              <select
                className="admin-input"
                value={form.kind}
                onChange={(e) => setForm({ ...form, kind: e.target.value as TimelineItemKind })}
              >
                <option value="experience">Pengalaman / Magang</option>
                <option value="achievement">Pencapaian / Award</option>
                <option value="certification">Sertifikasi</option>
                <option value="education">Pendidikan</option>
              </select>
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
              <span>URL Gambar Preview (opsional)</span>
              <input
                className="admin-input"
                placeholder="/images/sertifikat.png"
                value={form.previewImageUrl}
                onChange={(e) => setForm({ ...form, previewImageUrl: e.target.value })}
              />
              <small className="admin-field__hint">
                Kosongkan jika ingin memakai kartu preview tipografis otomatis.
              </small>
            </label>
            <label className="admin-field admin-field--full">
              <span>URL Tautan (opsional)</span>
              <input
                className="admin-input"
                placeholder="https://..."
                value={form.linkUrl}
                onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
              />
            </label>

            <div className="admin-field admin-field--full">
              <LocaleTabs
                activeLocale={activeLocale}
                onChange={setActiveLocale}
                enStatus={form.enTitle.trim() ? "Terisi" : "Fallback"}
                idStatus={form.idTitle.trim() ? "Terisi" : "Fallback"}
                note="Tab aktif langsung mengedit teks EN/ID yang tampil di landing page tanpa menimpa bahasa lainnya. Kosongkan field untuk fallback ke teks utama."
              />
            </div>

            <label className="admin-field">
              <span className="admin-field__label-row">
                <span>{isEn ? "Title · EN *" : "Judul · ID *"}</span>
                {isOverride(isEn ? form.enTitle : form.idTitle, form.title) && (
                  <span className="admin-field__badge">Override</span>
                )}
              </span>
              <input
                className="admin-input"
                placeholder={form.title || "UI/UX & Product Design Intern"}
                value={isEn ? form.enTitle : form.idTitle}
                onChange={(e) =>
                  setForm(
                    isEn
                      ? { ...form, enTitle: e.target.value }
                      : { ...form, idTitle: e.target.value },
                  )
                }
              />
            </label>
            <label className="admin-field">
              <span className="admin-field__label-row">
                <span>{isEn ? "Organization · EN" : "Instansi / Organisasi · ID"}</span>
                {isOverride(
                  isEn ? form.enOrganization : form.idOrganization,
                  form.organization,
                ) && <span className="admin-field__badge">Override</span>}
              </span>
              <input
                className="admin-input"
                placeholder={form.organization || "Contoh: PT Ranata Digital"}
                value={isEn ? form.enOrganization : form.idOrganization}
                onChange={(e) =>
                  setForm(
                    isEn
                      ? { ...form, enOrganization: e.target.value }
                      : { ...form, idOrganization: e.target.value },
                  )
                }
              />
            </label>
            <label className="admin-field admin-field--full">
              <span className="admin-field__label-row">
                <span>
                  {isEn
                    ? "Description · EN (hover preview card)"
                    : "Deskripsi Singkat · ID (kartu preview hover)"}
                </span>
                {isOverride(
                  isEn ? form.enDescription : form.idDescription,
                  form.description,
                ) && <span className="admin-field__badge">Override</span>}
              </span>
              <textarea
                className="admin-input"
                rows={2}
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
          </div>

          <div className="admin-panel__actions">
            <button type="submit" className="button button--primary" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Item"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {items.map((item) => (
          <article key={item.id} className="admin-row-card">
            <div className="admin-row-card__body">
              <div className="admin-row-card__meta">
                <span className="admin-pill">{item.year}</span>
                <span className="admin-pill">{getTimelineKindLabel(item.kind, "id")}</span>
                {item.organization && (
                  <span className="admin-row-card__year">{item.organization}</span>
                )}
              </div>
              <h3>{item.title}</h3>
              {item.description && <p>{item.description}</p>}
            </div>
            <div className="admin-row-card__actions">
              <button
                type="button"
                className="button button--secondary"
                onClick={() => setForm(toFormState(item))}
              >
                <Pencil size={15} aria-hidden="true" /> Edit
              </button>
              <button
                type="button"
                className="button button--secondary admin-btn-danger"
                onClick={() => void handleDelete(item)}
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
