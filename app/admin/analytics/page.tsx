import { requireAdminSession } from "../../../lib/auth";
import { getAnalyticsSummary } from "../../../lib/analytics";
import { AdminNav } from "../../../components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  await requireAdminSession("/admin/analytics");
  const summary = await getAnalyticsSummary();
  const maxProjectClicks = summary.topProjects[0]?.clicks ?? 1;

  return (
    <div className="admin-layout">
      <AdminNav />
      <main className="admin-main">
        <div className="admin-section">
          <header className="admin-section__top">
            <div>
              <p className="eyebrow">Visitor Insights</p>
              <h1>Analitik Pengunjung</h1>
              <p className="admin-shell__meta">
                Ringkasan ringan tanpa PII (tanpa IP, cookie tracking, atau fingerprinting) · Sumber:{" "}
                <strong>{summary.source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
              </p>
            </div>
          </header>

          {summary.source === "fallback" && (
            <div className="admin-alert admin-alert--warning">
              Data analitik belum tersambung ke D1. Setelah migrasi D1 dijalankan, semua view dan klik pengunjung akan tercatat otomatis.
            </div>
          )}

          <section className="admin-shell__grid">
            <article className="admin-stat-card">
              <span>Total Page Views</span>
              <strong>{summary.totalPageViews}</strong>
              <small>{summary.last7DaysViews} dalam 7 hari terakhir</small>
            </article>
            <article className="admin-stat-card">
              <span>Klik Proyek</span>
              <strong>{summary.totalProjectClicks}</strong>
              <small>Demo & repository</small>
            </article>
            <article className="admin-stat-card">
              <span>Download CV</span>
              <strong>{summary.totalCvDownloads}</strong>
              <small>Klik tombol CV di Hero</small>
            </article>
            <article className="admin-stat-card">
              <span>Klik Kontak</span>
              <strong>{summary.totalContactClicks}</strong>
              <small>Email, WhatsApp, GitHub, LinkedIn</small>
            </article>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__header">
              <h2>Proyek Terpopuler</h2>
            </div>
            {summary.topProjects.length === 0 ? (
              <p className="admin-shell__meta">Belum ada klik proyek yang tercatat.</p>
            ) : (
              <div className="admin-bar-list">
                {summary.topProjects.map((item) => (
                  <div key={item.target} className="admin-bar-row">
                    <div className="admin-bar-row__label">
                      <span>{item.target}</span>
                      <strong>{item.clicks} klik</strong>
                    </div>
                    <div className="admin-bar-track">
                      <div
                        className="admin-bar-fill"
                        style={{ width: `${Math.max(6, (item.clicks / maxProjectClicks) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="admin-panel">
            <div className="admin-panel__header">
              <h2>Interaksi Kontak</h2>
            </div>
            {summary.topContacts.length === 0 ? (
              <p className="admin-shell__meta">Belum ada klik kontak yang tercatat.</p>
            ) : (
              <div className="admin-list">
                {summary.topContacts.map((item) => (
                  <div key={item.target} className="admin-row-card">
                    <strong>{item.target}</strong>
                    <span className="admin-pill">{item.clicks} klik</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="admin-panel">
            <div className="admin-panel__header">
              <h2>Aktivitas Terbaru</h2>
            </div>
            {summary.recentEvents.length === 0 ? (
              <p className="admin-shell__meta">Belum ada aktivitas yang tercatat.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Path</th>
                      <th>Target</th>
                      <th>Waktu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentEvents.map((event, index) => (
                      <tr key={`${event.eventType}-${event.createdAt}-${index}`}>
                        <td><span className="admin-pill">{event.eventType}</span></td>
                        <td>{event.path}</td>
                        <td>{event.target || "-"}</td>
                        <td>{event.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
