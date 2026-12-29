import { requireAdminSession } from "../../lib/auth";
import { getAnalyticsSummary } from "../../lib/analytics";
import { getPortfolioData } from "../../lib/portfolio-repository";
import { isDraftPreviewActive } from "../../lib/preview";
import { AdminNav } from "../../components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdminSession("/admin");
  const [data, summary, draftPreviewActive] = await Promise.all([
    getPortfolioData({ includeDrafts: true }),
    getAnalyticsSummary(),
    isDraftPreviewActive(),
  ]);
  const publishedCount = data.projects.filter((p) => p.status === "published").length;
  const draftCount = data.projects.filter((p) => p.status === "draft").length;
  const maxProjectClicks = summary.topProjects[0]?.clicks ?? 1;

  return (
    <div className="admin-layout">
      <AdminNav draftPreviewActive={draftPreviewActive} />
      <main className="admin-main">
        <div className="admin-section">
          <header className="admin-section__top">
            <div>
              <p className="eyebrow">Admin Dashboard</p>
              <h1>Halo, {data.profile.displayName}</h1>
              <p className="admin-shell__meta">
                Sesi aktif hingga {new Date(session.exp * 1000).toLocaleString("id-ID")} · Sumber data:{" "}
                <strong>{data.source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
              </p>
            </div>
          </header>

          <section className="admin-shell__grid admin-summary-grid" aria-label="Ringkasan konten">
            <article className="admin-stat-card">
              <span>Total Proyek</span>
              <strong>{data.projects.length}</strong>
              <small>{publishedCount} published · {draftCount} draft</small>
            </article>
            <article className="admin-stat-card">
              <span>Timeline Karir</span>
              <strong>{data.timelineItems.length}</strong>
              <small>Milestone manual</small>
            </article>
            <article className="admin-stat-card">
              <span>Skills</span>
              <strong>{data.skills.length}</strong>
              <small>Disiplin aktif</small>
            </article>
            <article className="admin-stat-card">
              <span>Tool Groups</span>
              <strong>{data.toolGroups.length}</strong>
              <small>Badge orbit kartu Disciplines</small>
            </article>
          </section>

          <section className="admin-section admin-analytics-block" aria-labelledby="analytics-heading">
            <header className="admin-section__top">
              <div>
                <p className="eyebrow">Visitor Insights</p>
                <h2 id="analytics-heading">Analitik Pengunjung</h2>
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

            <section className="admin-shell__grid admin-summary-grid">
              <article className="admin-stat-card">
                <span>Total Page Views</span>
                <strong>{summary.totalPageViews}</strong>
                <small>{summary.last7DaysViews} dalam 7 hari terakhir</small>
              </article>
              <article className="admin-stat-card">
                <span>Klik Proyek</span>
                <strong>{summary.totalProjectClicks}</strong>
                <small>Demo &amp; repository</small>
              </article>
              <article className="admin-stat-card">
                <span>Download CV</span>
                <strong>{summary.totalCvDownloads}</strong>
                <small>Klik tombol CV di Hero &amp; Navbar</small>
              </article>
              <article className="admin-stat-card">
                <span>Klik Kontak</span>
                <strong>{summary.totalContactClicks}</strong>
                <small>Email, WhatsApp, GitHub, LinkedIn</small>
              </article>
            </section>

            <section className="admin-panel">
              <div className="admin-panel__header">
                <h3>Proyek Terpopuler</h3>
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
                <h3>Interaksi Kontak</h3>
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
                <h3>Aktivitas Terbaru</h3>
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
          </section>
        </div>
      </main>
    </div>
  );
}
