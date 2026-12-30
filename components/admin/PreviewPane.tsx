"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Globe,
  Monitor,
  Moon,
  RefreshCw,
  Rocket,
  Smartphone,
  Sun,
} from "lucide-react";
import type { Locale, ThemeMode } from "../../lib/i18n";
import { usePreferences } from "../providers/PreferencesProvider";

type PreviewProjectLink = {
  slug: string;
  title: string;
  status: "draft" | "published";
};

type PreviewPaneProps = {
  initialPreviewDrafts: boolean;
  publishedCount: number;
  draftCount: number;
  source: "d1" | "fallback";
  projects?: PreviewProjectLink[];
};

export function PreviewPane({
  initialPreviewDrafts,
  publishedCount,
  draftCount: initialDraftCount,
  source,
  projects = [],
}: PreviewPaneProps) {
  const { theme } = usePreferences();
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [previewLocale, setPreviewLocale] = useState<Locale>("en");
  const [previewThemeOverride, setPreviewThemeOverride] = useState<ThemeMode | null>(null);
  const previewTheme = previewThemeOverride ?? theme;
  const [previewPath, setPreviewPath] = useState<string>("/");
  const [previewDrafts, setPreviewDrafts] = useState(initialPreviewDrafts);
  const [draftCount, setDraftCount] = useState(initialDraftCount);
  const [published, setPublished] = useState(publishedCount);
  const [frameVersion, setFrameVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const iframeSrc = `${previewPath}?_preview=${frameVersion}&_preview_locale=${previewLocale}&_preview_theme=${previewTheme}`;

  async function toggleMode(enabled: boolean) {
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/preview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      if (!response.ok) {
        setFeedback({ type: "error", text: "Gagal mengubah mode preview." });
        return;
      }
      setPreviewDrafts(enabled);
      setFrameVersion((v) => v + 1);
    } catch {
      setFeedback({ type: "error", text: "Koneksi bermasalah saat mengubah mode." });
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishAll() {
    if (draftCount === 0) return;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/projects/publish-all", { method: "POST" });
      const data = (await response.json()) as { publishedCount?: number; error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal publish draft." });
        return;
      }
      const count = data.publishedCount ?? 0;
      setPublished((prev) => prev + count);
      setDraftCount(0);
      setFrameVersion((v) => v + 1);
      setFeedback({ type: "ok", text: `${count} proyek draft berhasil di-publish.` });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat publish." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Live Preview</p>
          <h1>Tampilan User & Draft</h1>
          <p className="admin-shell__meta">
            <strong>{published}</strong> published · <strong>{draftCount}</strong> draft · Sumber:{" "}
            <strong>{source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>

        <div className="admin-shell__actions">
          {draftCount > 0 && (
            <button
              type="button"
              className="button button--primary"
              onClick={() => void handlePublishAll()}
              disabled={busy}
            >
              <Rocket size={15} aria-hidden="true" />
              Publish Semua Draft ({draftCount})
            </button>
          )}
          <a
            className="button button--secondary"
            href={previewPath}
            target="_blank"
            rel="noreferrer"
          >
            Buka Tab Baru <ArrowUpRight size={15} aria-hidden="true" />
          </a>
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

      <div className="admin-preview-toolbar">
        <div className="admin-segmented" role="group" aria-label="Mode konten preview">
          <button
            type="button"
            className={!previewDrafts ? "is-active" : ""}
            aria-pressed={!previewDrafts}
            disabled={busy}
            onClick={() => void toggleMode(false)}
          >
            Published (User)
          </button>
          <button
            type="button"
            className={previewDrafts ? "is-active" : ""}
            aria-pressed={previewDrafts}
            disabled={busy}
            onClick={() => void toggleMode(true)}
          >
            Draft + Published
          </button>
        </div>

        <div className="admin-segmented" role="group" aria-label="Bahasa preview">
          <button
            type="button"
            className={previewLocale === "en" ? "is-active" : ""}
            aria-pressed={previewLocale === "en"}
            onClick={() => setPreviewLocale("en")}
          >
            <Globe size={14} aria-hidden="true" /> EN
          </button>
          <button
            type="button"
            className={previewLocale === "id" ? "is-active" : ""}
            aria-pressed={previewLocale === "id"}
            onClick={() => setPreviewLocale("id")}
          >
            ID
          </button>
        </div>

        <div className="admin-segmented" role="group" aria-label="Tema preview">
          <button
            type="button"
            className={previewTheme === "dark" ? "is-active" : ""}
            aria-pressed={previewTheme === "dark"}
            onClick={() => setPreviewThemeOverride("dark")}
          >
            <Moon size={14} aria-hidden="true" /> Dark
          </button>
          <button
            type="button"
            className={previewTheme === "light" ? "is-active" : ""}
            aria-pressed={previewTheme === "light"}
            onClick={() => setPreviewThemeOverride("light")}
          >
            <Sun size={14} aria-hidden="true" /> Light
          </button>
        </div>

        <div className="admin-segmented" role="group" aria-label="Ukuran layar preview">
          <button
            type="button"
            className={viewport === "desktop" ? "is-active" : ""}
            aria-pressed={viewport === "desktop"}
            onClick={() => setViewport("desktop")}
          >
            <Monitor size={15} aria-hidden="true" /> Desktop
          </button>
          <button
            type="button"
            className={viewport === "mobile" ? "is-active" : ""}
            aria-pressed={viewport === "mobile"}
            onClick={() => setViewport("mobile")}
          >
            <Smartphone size={15} aria-hidden="true" /> Mobile
          </button>
        </div>

        {projects.length > 0 && (
          <label className="admin-preview-path">
            <span className="sr-only">Pilih halaman preview</span>
            <select
              className="admin-input admin-preview-select"
              value={previewPath}
              onChange={(e) => setPreviewPath(e.target.value)}
            >
              <option value="/">Beranda (/)</option>
              {projects.map((project) => (
                <option key={project.slug} value={`/projects/${project.slug}`}>
                  Proyek: {project.title}
                  {project.status === "draft" ? " (Draft)" : ""}
                </option>
              ))}
            </select>
          </label>
        )}

        <button
          type="button"
          className="button button--secondary"
          onClick={() => setFrameVersion((v) => v + 1)}
          aria-label="Muat ulang preview"
        >
          <RefreshCw size={15} aria-hidden="true" /> Refresh
        </button>
      </div>

      <div className={`admin-preview-stage ${viewport === "mobile" ? "is-mobile" : ""}`}>
        <iframe
          key={`${previewDrafts ? "draft" : "live"}-${previewLocale}-${previewTheme}-${previewPath}-${frameVersion}`}
          src={iframeSrc}
          title="Live Preview Portofolio"
          className="admin-preview-frame"
        />
      </div>
    </div>
  );
}
