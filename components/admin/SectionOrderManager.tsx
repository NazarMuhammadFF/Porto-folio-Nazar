"use client";

import { useMemo, useState, type DragEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Lock,
  RotateCcw,
  Save,
  Undo2,
} from "lucide-react";
import {
  DEFAULT_SECTION_ORDER,
  NAV_SECTION_IDS,
  sanitizeSectionOrder,
} from "../../lib/admin-validation";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import type { HomeSectionId } from "../../types/portfolio";

type SectionOrderManagerProps = {
  initialOrder: HomeSectionId[];
  source: "d1" | "fallback";
};

type SectionMeta = {
  label: string;
  navLabel?: string;
  description: string;
  accent: "game" | "design" | "ai" | "frontend" | "primary";
};

const SECTION_META: Record<HomeSectionId, SectionMeta> = {
  skills: {
    label: "Skills",
    navLabel: "Skills",
    description: "Daftar disiplin keahlian utama & kartu kapabilitas",
    accent: "game",
  },
  featured: {
    label: "Featured Project",
    description: "Sorotan studi kasus utama di halaman beranda",
    accent: "ai",
  },
  projects: {
    label: "Projects",
    navLabel: "Projects",
    description: "Katalog proyek dengan filter kategori & pencarian",
    accent: "frontend",
  },
  process: {
    label: "Method / Process",
    navLabel: "Process",
    description: "6 langkah alur kerja dengan kartu glow & schematic",
    accent: "design",
  },
  tools: {
    label: "Tools & Stack",
    description: "Kelompok perangkat & teknologi yang digunakan",
    accent: "primary",
  },
  about: {
    label: "About & Timeline",
    navLabel: "About",
    description: "Bio singkat, status, dan timeline karir per tahun",
    accent: "frontend",
  },
  contact: {
    label: "Contact",
    navLabel: "Contact",
    description: "Ajakan kolaborasi, tombol kontak, dan formulir pesan",
    accent: "game",
  },
};

const HOME_ONLY_COUNT = DEFAULT_SECTION_ORDER.length - NAV_SECTION_IDS.length;

function reorderList(
  list: HomeSectionId[],
  fromIndex: number,
  toIndex: number,
): HomeSectionId[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return list;
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function SectionOrderManager({
  initialOrder,
  source,
}: SectionOrderManagerProps) {
  const [savedOrder, setSavedOrder] = useState<HomeSectionId[]>(() =>
    sanitizeSectionOrder(initialOrder),
  );
  const [order, setOrder] = useState<HomeSectionId[]>(() =>
    sanitizeSectionOrder(initialOrder),
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const isDirty = useMemo(
    () => order.join(",") !== savedOrder.join(","),
    [order, savedOrder],
  );

  const isDefault = useMemo(
    () => order.join(",") === DEFAULT_SECTION_ORDER.join(","),
    [order],
  );

  const navItems = useMemo(
    () => [
      { id: "hero" as const, label: "Home", moved: false },
      ...order
        .filter((id) => NAV_SECTION_IDS.includes(id))
        .map((id) => ({
          id,
          label: SECTION_META[id].navLabel ?? SECTION_META[id].label,
          moved: order.indexOf(id) !== savedOrder.indexOf(id),
        })),
    ],
    [order, savedOrder],
  );

  function move(index: number, delta: -1 | 1) {
    const nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= order.length) return;
    setFeedback(null);
    setOrder((current) => reorderList(current, index, nextIndex));
  }

  function handleDragStart(event: DragEvent<HTMLLIElement>, index: number) {
    if (saving) {
      event.preventDefault();
      return;
    }
    setDragIndex(index);
    setDropIndex(index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }

  function handleDragOver(event: DragEvent<HTMLLIElement>, index: number) {
    if (dragIndex === null || saving) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dropIndex !== index) {
      setDropIndex(index);
    }
  }

  function handleDrop(event: DragEvent<HTMLLIElement>, targetIndex: number) {
    event.preventDefault();
    const raw = event.dataTransfer.getData("text/plain");
    const fromIndex = dragIndex ?? (raw !== "" ? Number(raw) : null);
    setDragIndex(null);
    setDropIndex(null);
    if (fromIndex === null || Number.isNaN(fromIndex) || fromIndex === targetIndex) {
      return;
    }
    setFeedback(null);
    setOrder((current) => reorderList(current, fromIndex, targetIndex));
  }

  function handleDragEnd() {
    setDragIndex(null);
    setDropIndex(null);
  }

  function handleReset() {
    setFeedback(null);
    setOrder([...DEFAULT_SECTION_ORDER]);
  }

  function handleRevert() {
    setFeedback(null);
    setOrder([...savedOrder]);
  }

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sectionOrder: order }),
      });
      const data = (await response.json()) as {
        profile?: SiteProfileData;
        error?: string;
      };
      if (!response.ok || !data.profile) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal menyimpan urutan section.",
        });
        return;
      }
      const nextSaved = sanitizeSectionOrder(data.profile.sectionOrder);
      setSavedOrder(nextSaved);
      setOrder(nextSaved);
      setFeedback({
        type: "ok",
        text: "Urutan section & Navbar berhasil disimpan.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi gagal saat menyimpan urutan section.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-section section-order-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Layout & Navigation</p>
          <h2>Urutan Section & Navbar</h2>
          <p className="admin-shell__meta">
            Seret baris atau klik panah untuk mengubah urutan tampil halaman utama. Navbar otomatis mengikuti urutan ini.
          </p>
        </div>
        <div className="section-order-top-actions">
          {isDirty && (
            <button
              type="button"
              className="button button--secondary section-order-reset"
              onClick={handleRevert}
              disabled={saving}
            >
              <Undo2 size={15} aria-hidden="true" /> Batal
            </button>
          )}
          <button
            type="button"
            className="button button--secondary section-order-reset"
            onClick={handleReset}
            disabled={saving || isDefault}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset Default
          </button>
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

      <div className="admin-panel profile-card section-order-panel">
        <div className="section-order-navmock" aria-label="Preview langsung urutan Navbar">
          <div className="section-order-navmock__head">
            <div className="section-order-navmock__title">
              <span>Preview Navbar Langsung</span>
              <span className="section-order-navmock__stats">
                {navItems.length} menu Navbar · {HOME_ONLY_COUNT} hanya di beranda
              </span>
            </div>
            {isDirty ? (
              <span className="section-order-dirty">Belum disimpan</span>
            ) : (
              <span className="section-order-synced">Tersimpan</span>
            )}
          </div>
          <div className="section-order-navmock__bar">
            <strong className="section-order-navmock__brand">
              Nazar<span>.</span>
            </strong>
            <div className="section-order-navmock__links">
              {navItems.map((item) => (
                <span
                  key={item.id}
                  className={[
                    "section-order-navmock__link",
                    item.id === "hero" ? "is-home" : "",
                    item.moved ? "is-moved" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="section-order-table" role="region" aria-label="Daftar urutan section halaman utama">
          <div className="section-order-head" aria-hidden="true">
            <span>Pos</span>
            <span>Section</span>
            <span>Tampil di</span>
            <span className="is-right">Urutan</span>
          </div>

          <ul className="section-order-list">
            <li className="section-order-row is-locked">
              <div className="section-order-row__lead">
                <span className="section-order-handle is-locked" aria-hidden="true">
                  <Lock size={14} />
                </span>
                <span className="section-order-row__pos">00</span>
              </div>
              <div className="section-order-row__text">
                <div className="section-order-row__title-line">
                  <strong>Hero</strong>
                </div>
                <small>Pembuka halaman utama (posisi selalu paling atas)</small>
              </div>
              <div className="section-order-row__place">
                <span className="admin-pill is-live section-order-pill">
                  <span className="section-order-dot" aria-hidden="true" />
                  Navbar
                </span>
              </div>
              <div className="section-order-row__actions">
                <span className="section-order-row__lock">
                  <Lock size={12} aria-hidden="true" /> Tetap
                </span>
              </div>
            </li>

            {order.map((id, index) => {
              const meta = SECTION_META[id];
              const inNav = NAV_SECTION_IDS.includes(id);
              const savedIndex = savedOrder.indexOf(id);
              const movedFrom = savedIndex !== -1 && savedIndex !== index ? savedIndex + 1 : null;
              const isDragging = dragIndex === index;
              const isDropTarget =
                dropIndex === index && dragIndex !== null && dragIndex !== index;

              return (
                <li
                  key={id}
                  draggable={!saving}
                  onDragStart={(event) => handleDragStart(event, index)}
                  onDragOver={(event) => handleDragOver(event, index)}
                  onDrop={(event) => handleDrop(event, index)}
                  onDragEnd={handleDragEnd}
                  className={[
                    "section-order-row",
                    `accent-${meta.accent}`,
                    movedFrom !== null ? "is-moved" : "",
                    isDragging ? "is-dragging" : "",
                    isDropTarget ? "is-drop-target" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className="section-order-row__lead">
                    <span
                      className="section-order-handle"
                      title="Seret untuk memindahkan posisi"
                      aria-hidden="true"
                    >
                      <GripVertical size={16} />
                    </span>
                    <span className="section-order-row__pos">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="section-order-row__text">
                    <div className="section-order-row__title-line">
                      <strong>{meta.label}</strong>
                      {movedFrom !== null && (
                        <span className="section-order-moved-tag">
                          dari {String(movedFrom).padStart(2, "0")}
                        </span>
                      )}
                    </div>
                    <small>{meta.description}</small>
                  </div>

                  <div className="section-order-row__place">
                    {inNav ? (
                      <span className="admin-pill is-live section-order-pill">
                        <span className="section-order-dot" aria-hidden="true" />
                        Navbar
                      </span>
                    ) : (
                      <span className="admin-pill section-order-pill is-home-only">
                        Beranda saja
                      </span>
                    )}
                  </div>

                  <div className="section-order-row__actions">
                    <div className="section-order-btns" role="group" aria-label={`Atur urutan ${meta.label}`}>
                      <button
                        type="button"
                        className="icon-button section-order-btn"
                        onClick={() => move(index, -1)}
                        disabled={index === 0 || saving}
                        aria-label={`Geser ${meta.label} ke atas`}
                        title="Geser ke atas"
                      >
                        <ArrowUp size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-button section-order-btn"
                        onClick={() => move(index, 1)}
                        disabled={index === order.length - 1 || saving}
                        aria-label={`Geser ${meta.label} ke bawah`}
                        title="Geser ke bawah"
                      >
                        <ArrowDown size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="section-order-footer">
          <div className="section-order-footer__status">
            <span
              className={`section-order-footer__dot ${isDirty ? "is-dirty" : "is-saved"}`}
              aria-hidden="true"
            />
            <p>
              {isDirty
                ? "Ada perubahan urutan yang belum disimpan."
                : `Urutan tersimpan di ${source === "d1" ? "Cloudflare D1" : "fallback lokal"}.`}
            </p>
          </div>
          <div className="section-order-footer__actions">
            {isDirty && (
              <button
                type="button"
                className="button button--secondary section-order-reset"
                onClick={handleRevert}
                disabled={saving}
              >
                Batal Perubahan
              </button>
            )}
            <button
              type="button"
              className="button button--primary"
              onClick={() => void handleSave()}
              disabled={saving || !isDirty}
            >
              <Save size={16} aria-hidden="true" />
              {saving ? "Menyimpan..." : "Simpan Urutan"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
