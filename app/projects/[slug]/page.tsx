import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, GitBranch } from "lucide-react";
import { Navbar } from "../../../components/layout/Navbar";
import { Footer } from "../../../components/layout/Footer";
import { TechnologyBadge } from "../../../components/ui/TechnologyBadge";
import { ProjectPlaceholderCover } from "../../../components/ui/ProjectPlaceholderCover";
import { ProjectCoverMedia } from "../../../components/ui/ProjectCoverMedia";
import { PageViewTracker } from "../../../components/analytics/PageViewTracker";
import {
  getDictionary,
  getProjectContextLabel,
  hasPartnerContext,
} from "../../../lib/i18n";
import { pickLocalizedText } from "../../../lib/i18n-content";
import { getRequestLocale } from "../../../lib/locale-server";
import {
  getBehanceGalleryUrl,
  isBehanceEmbedUrl,
  normalizeBehanceEmbedUrl,
} from "../../../lib/embeds";
import { getCoverPreviewImageUrl } from "../../../lib/media";
import { getProjectBySlug } from "../../../lib/portfolio-repository";
import { isDraftPreviewActive } from "../../../lib/preview";

export const dynamic = "force-dynamic";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const [{ slug }, includeDrafts, locale] = await Promise.all([
    params,
    isDraftPreviewActive(),
    getRequestLocale(),
  ]);
  const t = getDictionary(locale);
  const { project } = await getProjectBySlug(slug, { includeDrafts });

  if (!project) {
    return { title: t.meta.notFoundTitle };
  }

  const description = pickLocalizedText(
    project.description,
    project.translations,
    locale,
    "description",
  );

  return {
    title: `${project.title} | ${t.meta.siteName}`,
    description,
    openGraph: {
      title: `${project.title} — ${project.category}`,
      description,
      type: "article",
      images: [
        getCoverPreviewImageUrl(project.coverImageUrl, project.posterOffsetSeconds) || "/og.png",
      ],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const [{ slug }, includeDrafts, locale] = await Promise.all([
    params,
    isDraftPreviewActive(),
    getRequestLocale(),
  ]);
  const t = getDictionary(locale);
  const { project, related, profile } = await getProjectBySlug(slug, { includeDrafts });

  if (!project) {
    notFound();
  }

  const description = pickLocalizedText(
    project.description,
    project.translations,
    locale,
    "description",
  );
  const role = pickLocalizedText(
    project.caseStudyRole,
    project.translations,
    locale,
    "caseStudyRole",
  );
  const challenge = pickLocalizedText(
    project.caseStudyChallenge,
    project.translations,
    locale,
    "caseStudyChallenge",
  );
  const solution = pickLocalizedText(
    project.caseStudySolution,
    project.translations,
    locale,
    "caseStudySolution",
  );
  const rawPartnerName = hasPartnerContext(project.projectContext) ? project.partnerName : "";
  const partnerName = rawPartnerName
    ? pickLocalizedText(rawPartnerName, project.translations, locale, "partnerName")
    : "";

  const hasLiveDemo = Boolean(project.liveDemoUrl && project.liveDemoUrl !== "#");
  const hasRepo = Boolean(project.repositoryUrl && project.repositoryUrl !== "#");
  const contextLabel = getProjectContextLabel(project.projectContext, locale);
  const partnerUrl = partnerName && project.partnerUrl ? project.partnerUrl : "";

  return (
    <>
      {!includeDrafts && <PageViewTracker path={`/projects/${project.slug}`} />}
      {includeDrafts && (
        <div className="preview-draft-banner" role="status">
          <span>{t.common.draftBanner}</span>
          <Link href="/admin/preview">{t.common.managePreview}</Link>
        </div>
      )}
      <Navbar profile={profile} />
      <main className="project-detail">
        <div className="container">
          <Link href="/#projects" className="project-detail__back">
            <ArrowLeft size={16} aria-hidden="true" /> {t.projectDetail.backToProjects}
          </Link>

          <header className="project-detail__header">
            <p className="eyebrow">
              {project.category} · {project.year}
              {project.status === "draft" ? ` · ${t.projectDetail.draftBadge}` : ""}
            </p>
            {(contextLabel || partnerName) && (
              <div className="project-detail__context">
                {contextLabel && <span className="project-context-pill">{contextLabel}</span>}
                {partnerName && (
                  <span className="project-detail__partner">
                    {t.projectDetail.partnerLabel}{" "}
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
            <p className="project-detail__lead">{description}</p>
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
                    {t.projectDetail.liveDemo} <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
                {hasRepo && (
                  <a
                    className="button button--secondary"
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <GitBranch size={17} aria-hidden="true" /> {t.projectDetail.repository}
                  </a>
                )}
              </div>
            )}
          </header>

          <div className="project-detail__hero">
            {project.coverImageUrl ? (
              <ProjectCoverMedia
                src={project.coverImageUrl}
                alt={project.title}
                className="project-cover-img"
                posterOffsetSeconds={project.posterOffsetSeconds}
              />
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
              <h2>{t.projectDetail.roleHeading}</h2>
              <p>{role || `${project.category} ${t.projectDetail.fallbackRoleSuffix}`}</p>
            </article>
            <article className="project-detail__card">
              <h2>{t.projectDetail.challengeHeading}</h2>
              <p>{challenge || t.projectDetail.fallbackChallenge}</p>
            </article>
            <article className="project-detail__card">
              <h2>{t.projectDetail.solutionHeading}</h2>
              <p>{solution || t.projectDetail.fallbackSolution}</p>
            </article>
          </section>

          {project.gallery.length > 0 && (
            <section className="project-detail__gallery">
              <h2>{t.projectDetail.galleryHeading}</h2>
              <div className="project-detail__gallery-grid">
                {project.gallery.map((itemUrl, idx) => {
                  const normalizedBehanceUrl = isBehanceEmbedUrl(itemUrl)
                    ? normalizeBehanceEmbedUrl(itemUrl)
                    : null;

                  if (normalizedBehanceUrl) {
                    const behanceGalleryUrl = getBehanceGalleryUrl(normalizedBehanceUrl);
                    return (
                      <figure
                        key={`${normalizedBehanceUrl}-${idx}`}
                        className="project-detail__gallery-item project-detail__gallery-item--embed"
                      >
                        <div className="project-detail__embed-frame">
                          <iframe
                            src={normalizedBehanceUrl}
                            title={`${project.title} — Behance`}
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allow="clipboard-write; fullscreen"
                            allowFullScreen
                            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                          />
                        </div>
                        {behanceGalleryUrl && (
                          <figcaption className="project-detail__embed-caption">
                            <span className="project-detail__embed-label">Behance</span>
                            <a
                              href={behanceGalleryUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="project-detail__embed-link"
                            >
                              {t.projectDetail.openOnBehance}{" "}
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </a>
                          </figcaption>
                        )}
                      </figure>
                    );
                  }

                  return (
                    <figure key={`${itemUrl}-${idx}`} className="project-detail__gallery-item">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={itemUrl}
                        alt={`${project.title} ${t.projectDetail.screenshotLabel} ${idx + 1}`}
                      />
                    </figure>
                  );
                })}
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section className="project-detail__related">
              <div className="project-detail__related-head">
                <h2>{t.projectDetail.relatedHeading}</h2>
                <Link href="/#projects">{t.projectDetail.viewAll}</Link>
              </div>
              <div className="projects__grid">
                {related.map((item) => {
                  const itemDescription = pickLocalizedText(
                    item.description,
                    item.translations,
                    locale,
                    "description",
                  );
                  return (
                    <article key={item.slug} className="project-card">
                      <div className="project-card__body">
                        <div className="project-card__meta">
                          <span>{item.category}</span>
                          <span>{item.year}</span>
                        </div>
                        <h3>{item.title}</h3>
                        <p>{itemDescription}</p>
                        <div className="project-card__links">
                          <Link href={`/projects/${item.slug}`}>
                            {t.projectDetail.viewCaseStudy}{" "}
                            <ArrowUpRight size={17} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer profile={profile} />
    </>
  );
}
