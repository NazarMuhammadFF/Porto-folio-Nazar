"use client";

import { useState } from "react";
import { Check, Mail, MailOpen, Trash2 } from "lucide-react";
import { buildInboxReplyMailtoHref } from "../../lib/contact-links";

export type InboxMessage = {
  id: number;
  name: string;
  email: string;
  body: string;
  isRead: boolean;
  createdAt: string;
};

type InboxManagerProps = {
  initialMessages: InboxMessage[];
  source: "d1" | "fallback";
};

export function InboxManager({ initialMessages, source }: InboxManagerProps) {
  const [messages, setMessages] = useState<InboxMessage[]>(initialMessages);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const unreadCount = messages.filter((item) => !item.isRead).length;
  const visibleMessages = filter === "unread" ? messages.filter((item) => !item.isRead) : messages;

  async function toggleRead(message: InboxMessage) {
    setBusyId(message.id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/messages/${message.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isRead: !message.isRead }),
      });
      const data = (await response.json()) as { message?: InboxMessage; error?: string };
      if (!response.ok || !data.message) {
        setFeedback({ type: "error", text: data.error ?? "Gagal memperbarui status pesan." });
        return;
      }
      setMessages((current) =>
        current.map((item) => (item.id === message.id ? data.message! : item)),
      );
    } catch {
      setFeedback({ type: "error", text: "Koneksi bermasalah saat memperbarui pesan." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(message: InboxMessage) {
    if (!window.confirm(`Hapus pesan dari "${message.name}"?`)) return;
    setBusyId(message.id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/messages/${message.id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error ?? "Gagal menghapus pesan." });
        return;
      }
      setMessages((current) => current.filter((item) => item.id !== message.id));
      setFeedback({ type: "ok", text: "Pesan dihapus." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi bermasalah saat menghapus pesan." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-section">
      <div className="admin-section__top">
        <div>
          <p className="eyebrow">Messages</p>
          <h1>Inbox Pesan</h1>
          <p className="admin-shell__meta">
            <strong>{unreadCount}</strong> belum dibaca · <strong>{messages.length}</strong> total · Sumber:{" "}
            <strong>{source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>

        <div className="admin-segmented" role="group" aria-label="Filter pesan">
          <button
            type="button"
            className={filter === "all" ? "is-active" : ""}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            Semua ({messages.length})
          </button>
          <button
            type="button"
            className={filter === "unread" ? "is-active" : ""}
            aria-pressed={filter === "unread"}
            onClick={() => setFilter("unread")}
          >
            Belum Dibaca ({unreadCount})
          </button>
        </div>
      </div>

      {source === "fallback" && (
        <div className="admin-alert admin-alert--warning">
          Inbox belum tersambung ke D1. Setelah migrasi D1 dijalankan, pesan dari form kontak akan masuk ke sini.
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

      {visibleMessages.length === 0 ? (
        <div className="admin-panel">
          <p className="admin-shell__meta">
            {filter === "unread" ? "Semua pesan sudah dibaca." : "Belum ada pesan masuk."}
          </p>
        </div>
      ) : (
        <div className="admin-list">
          {visibleMessages.map((message) => (
            <article
              key={message.id}
              className={`admin-row-card admin-message-card ${!message.isRead ? "is-unread" : ""}`}
            >
              <div className="admin-row-card__body">
                <div className="admin-row-card__meta">
                  <span className={`admin-pill ${!message.isRead ? "is-live" : ""}`}>
                    {message.isRead ? "Dibaca" : "Baru"}
                  </span>
                  <span className="admin-row-card__year">{message.createdAt}</span>
                </div>
                <h3>{message.name}</h3>
                <a
                  className="admin-message-email"
                  href={buildInboxReplyMailtoHref(message.email, message.name)}
                >
                  <Mail size={14} aria-hidden="true" /> {message.email}
                </a>
                <p className="admin-message-body">{message.body}</p>
              </div>
              <div className="admin-row-card__actions">
                <button
                  type="button"
                  className="button button--secondary"
                  disabled={busyId === message.id}
                  onClick={() => void toggleRead(message)}
                >
                  {message.isRead ? (
                    <>
                      <MailOpen size={15} aria-hidden="true" /> Tandai Belum
                    </>
                  ) : (
                    <>
                      <Check size={15} aria-hidden="true" /> Tandai Dibaca
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="button button--secondary admin-btn-danger"
                  disabled={busyId === message.id}
                  onClick={() => void handleDelete(message)}
                >
                  <Trash2 size={15} aria-hidden="true" /> Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
