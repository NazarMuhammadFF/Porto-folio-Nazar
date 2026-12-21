import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, GitBranch } from "lucide-react";
import { Navbar } from "../../../components/layout/Navbar";
import { Footer } from "../../../components/layout/Footer";
import { TechnologyBadge } from "../../../components/ui/TechnologyBadge";
import { ProjectPlaceholderCover } from "../../../components/ui/ProjectPlaceholderCover";
import { PageViewTracker } from "../../../components/analytics/PageViewTracker";
import { getProjectContextLabel, hasPartnerContext } from "../../../lib/i18n";
import { getProjectBySlug } from "../../../lib/portfolio-repository";
import { isDraftPreviewActive } from "../../../lib/preview";

export const dynamic = "force-dynamic";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const includeDrafts = await isDraftPreviewActive();
  const { project } = await getProjectBySlug(slug, { includeDrafts });

  if (!project) {
    return { title: "Proyek tidak ditemukan | Nazar Portfolio" };
  }

  return {
    title: `${project.title} | Nazar Portfolio`,
    description: project.description,
    openGraph: {
      title: `${project.title} — ${project.category}`,
      description: project.description,
      type: "article",
      images: [project.coverImageUrl || "/og.png"],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const includeDrafts = await isDraftPreviewActive();
  const { project, related, profile } = await getProjectBySlug(slug, { includeDrafts });

  if (!project) {
    notFound();
  }

  const hasLiveDemo = Boolean(project.liveDemoUrl && project.liveDemoUrl !== "#");
  const hasRepo = Boolean(project.repositoryUrl && project.repositoryUrl !== "#");
  const contextLabel = getProjectContextLabel(project.projectContext, "id");
  const partnerName =
    hasPartnerContext(project.projectContext) && project.partnerName
      ? project.partnerName
      : "";
  const partnerUrl = partnerName && project.partnerUrl ? project.partnerUrl : "";

  return (
    <>
      {!includeDrafts && <PageViewTracker path={`/projects/${project.slug}`} />}
      {includeDrafts && (
        <div className="preview-draft-banner" role="status">
          <span>Mode Preview Draft aktif — hanya admin yang melihat konten draft.</span>
          <Link href="/admin/preview">Kelola Preview</Link>
        </div>
      )}
      <Navbar profile={profile} />
      <main className="project-detail">
        <div className="container">
          <Link href="/#projects" className="project-detail__back">
            <ArrowLeft size={16} aria-hidden="true" /> Kembali ke Proyek
          </Link>

          <header className="project-detail__header">
            <p className="eyebrow">
              {project.category} · {project.year}
              {project.status === "draft" ? " · DRAFT" : ""}
            </p>
            {(contextLabel || partnerName) && (
              <div className="project-detail__context">
                {contextLabel && <span className="project-context-pill">{contextLabel}</span>}
                {partnerName && (
                  <span className="project-detail__partner">
                    Mitra:{" "}
                    {partnerUrl ? (
                      <a
                        className="project-detail__partner-link"
                        href={partnerUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {partnerName} <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    ) : (
                      <strong>{partnerName}</strong>
                    )}
                  </span>
                )}
              </div>
            )}
            <h1>{project.title}</h1>
            <p className="project-detail__lead">{project.description}</p>
            <div className="badge-list">
              {project.technologies.map((tech) => (
                <TechnologyBadge key={tech}>{tech}</TechnologyBadge>
              ))}
            </div>
            {(hasLiveDemo || hasRepo) && (
              <div className="project-detail__actions">
                {hasLiveDemo && (
                  <a
                    className="button button--primary"
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Live Demo <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
                {hasRepo && (
                  <a
                    className="button button--secondary"
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <GitBranch size={17} aria-hidden="true" /> Repository
                  </a>
                )}
              </div>
            )}
          </header>

          <div className="project-detail__hero">
            {project.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={project.coverImageUrl} alt={project.title} className="project-cover-img" />
            ) : (
              <ProjectPlaceholderCover
                title={project.title}
                category={project.category}
                year={project.year}
                slug={project.slug}
                variant="detail"
              />
            )}
          </div>

          <section className="project-detail__grid">
            <article className="project-detail__card">
              <h2>Peran</h2>
              <p>{project.caseStudyRole || `${project.category} Developer & Designer`}</p>
            </article>
            <article className="project-detail__card">
              <h2>Tantangan</h2>
              <p>
                {project.caseStudyChallenge ||
                  "Merancang alur kerja, antarmuka, dan sistem inti yang mudah digunakan sekaligus tetap fleksibel untuk dikembangkan."}
              </p>
            </article>
            <article className="project-detail__card">
              <h2>Solusi</h2>
              <p>
                {project.caseStudySolution ||
                  "Membangun arsitektur modular dengan iterasi cepat berdasarkan kebutuhan pengguna serta evaluasi langsung pada prototipe."}
              </p>
            </article>
          </section>

          {project.gallery.length > 0 && (
            <section className="project-detail__gallery">
              <h2>Galeri Proyek</h2>
              <div className="project-detail__gallery-grid">
                {project.gallery.map((imageUrl, idx) => (
                  <figure key={`${imageUrl}-${idx}`} className="project-detail__gallery-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt={`${project.title} screenshot ${idx + 1}`} />
                  </figure>
                ))}
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section className="project-detail__related">
              <div className="project-detail__related-head">
                <h2>Proyek Lainnya</h2>
                <Link href="/#projects">Lihat semua</Link>
              </div>
              <div className="projects__grid">
                {related.map((item) => (
                  <article key={item.slug} className="project-card">
                    <div className="project-card__body">
                      <div className="project-card__meta">
                        <span>{item.category}</span>
                        <span>{item.year}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                      <div className="project-card__links">
                        <Link href={`/projects/${item.slug}`}>
                          Lihat Studi Kasus <ArrowUpRight size={17} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer profile={profile} />
    </>
  );
}
