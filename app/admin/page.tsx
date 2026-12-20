import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requireAdminSession } from "../../lib/auth";
import { getPortfolioData } from "../../lib/portfolio-repository";
import { LogoutButton } from "../../components/admin/LogoutButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdminSession("/admin");
  const data = await getPortfolioData({ includeDrafts: true });

  return (
    <main className="admin-shell">
      <header className="admin-shell__header container">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h1>Halo, {data.profile.displayName}</h1>
          <p className="admin-shell__meta">
            Sesi aktif hingga {new Date(session.exp * 1000).toLocaleString("id-ID")} · Sumber data:{" "}
            <strong>{data.source === "d1" ? "Cloudflare D1" : "Fallback lokal"}</strong>
          </p>
        </div>
        <div className="admin-shell__actions">
          <Link className="button button--secondary" href="/">
            Lihat Situs <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <LogoutButton />
        </div>
      </header>

      <section className="container admin-shell__grid">
        <article className="admin-stat-card">
          <span>Proyek</span>
          <strong>{data.projects.length}</strong>
        </article>
        <article className="admin-stat-card">
          <span>Skills</span>
          <strong>{data.skills.length}</strong>
        </article>
        <article className="admin-stat-card">
          <span>Tool Groups</span>
          <strong>{data.toolGroups.length}</strong>
        </article>
      </section>
    </main>
  );
}
