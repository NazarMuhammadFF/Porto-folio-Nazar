"use client";

import { useState } from "react";
import { ArrowUpRight, Monitor, RefreshCw, Rocket, Smartphone } from "lucide-react";

type PreviewPaneProps = {
  initialPreviewDrafts: boolean;
  publishedCount: number;
  draftCount: number;
  source: "d1" | "fallback";
};

export function PreviewPane({
  initialPreviewDrafts,
  publishedCount,
  draftCount: initialDraftCount,
  source,
}: PreviewPaneProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [previewDrafts, setPreviewDrafts] = useState(initialPreviewDrafts);
  const [draftCount, setDraftCount] = useState(initialDraftCount);
  const [published, setPublished] = useState(publishedCount);
  const [frameVersion, setFrameVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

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
          <a className="button button--secondary" href="/" target="_blank" rel="noreferrer">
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
          key={`${previewDrafts ? "draft" : "live"}-${frameVersion}`}
          src={`/?_preview=${frameVersion}`}
          title="Live Preview Portofolio"
          className="admin-preview-frame"
        />
      </div>
    </div>
  );
}
