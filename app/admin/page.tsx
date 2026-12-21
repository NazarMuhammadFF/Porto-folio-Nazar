import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireAdminSession } from "../../lib/auth";
import { getPortfolioData } from "../../lib/portfolio-repository";
import { AdminNav } from "../../components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdminSession("/admin");
  const data = await getPortfolioData({ includeDrafts: true });
  const publishedCount = data.projects.filter((p) => p.status === "published").length;
  const draftCount = data.projects.filter((p) => p.status === "draft").length;

  return (
    <div className="admin-layout">
      <AdminNav />
      <main className="admin-main">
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

        <section className="admin-shell__grid">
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
            <small>Kelompok teknologi</small>
          </article>
        </section>

        <section className="admin-quick-links">
          <Link className="admin-quick-card" href="/admin/projects">
            <div>
              <strong>Kelola Proyek</strong>
              <span>Tambah, edit, upload gambar, atur featured & draft/published</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="admin-quick-card" href="/admin/timeline">
            <div>
              <strong>Timeline Karir</strong>
              <span>Catat pengalaman, magang, pencapaian, sertifikasi & pendidikan per tahun</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="admin-quick-card" href="/admin/profile">
            <div>
              <strong>Profil, Kontak, CV & Urutan Section</strong>
              <span>Edit copy hero, bio about, link sosial, CV, serta urutan section & Navbar</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="admin-quick-card" href="/admin/skills">
            <div>
              <strong>Skills & Tools</strong>
              <span>Perbarui daftar keahlian dan kelompok stack teknologi</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="admin-quick-card" href="/admin/preview">
            <div>
              <strong>Live Preview</strong>
              <span>Lihat tampilan desktop/mobile dan uji konten draft sebelum publish</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="admin-quick-card" href="/admin/inbox">
            <div>
              <strong>Inbox Pesan</strong>
              <span>Baca, tandai selesai, atau hapus pesan dari pengunjung</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="admin-quick-card" href="/admin/analytics">
            <div>
              <strong>Analitik Pengunjung</strong>
              <span>Pantau view halaman, proyek terpopuler, download CV & klik kontak</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
      </main>
    </div>
  );
}
