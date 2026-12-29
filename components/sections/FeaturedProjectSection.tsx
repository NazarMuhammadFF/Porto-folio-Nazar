"use client";

import Link from "next/link";
import { ArrowUpRight, GitBranch, Sparkles } from "lucide-react";
import { trackEvent } from "../../lib/analytics-client";
import type { PortfolioProject } from "../../lib/portfolio-repository";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TechnologyBadge } from "../ui/TechnologyBadge";
import { ProjectPlaceholderCover } from "../ui/ProjectPlaceholderCover";
import { ProjectCoverMedia } from "../ui/ProjectCoverMedia";
import { usePreferences } from "../providers/PreferencesProvider";
import {
  getProjectContextLabel,
  getProjectStageLabel,
  hasPartnerContext,
} from "../../lib/i18n";
import { pickLocalizedText } from "../../lib/i18n-content";
import { formatSectionEyebrow } from "../../lib/section-numbering";

type FeaturedProjectSectionProps = {
  project?: PortfolioProject;
  sectionNumber?: string;
};

export function FeaturedProjectSection({
  project,
  sectionNumber,
}: FeaturedProjectSectionProps) {
  const { locale, t } = usePreferences();
  if (!project) return null;

  const title = project.title;
  const category = project.category ?? t.featured.fallbackCategory;
  const description = pickLocalizedText(
    project.description,
    project.translations,
    locale,
    "description",
  );
  const role = project.caseStudyRole
    ? pickLocalizedText(project.caseStudyRole, project.translations, locale, "caseStudyRole")
    : t.featured.fallbackRole;
  const year = project.year ?? "2026";
  const stageLabel = getProjectStageLabel(project.developmentStage, locale);
  const technologies =
    project.technologies.length > 0
      ? project.technologies
      : ["Unity", "Godot", "C#", "GDScript", "Game Design", "UI/UX"];
  const repoUrl = project.repositoryUrl && project.repositoryUrl !== "#" ? project.repositoryUrl : null;
  const caseStudyHref = `/projects/${project.slug}`;
  const coverImageUrl = project.coverImageUrl ?? null;
  const contextLabel = getProjectContextLabel(project.projectContext, locale);
  const rawPartnerName =
    hasPartnerContext(project.projectContext) && project.partnerName
      ? project.partnerName
      : "";
  const partnerName = rawPartnerName
    ? pickLocalizedText(rawPartnerName, project.translations, locale, "partnerName")
    : "";
  const partnerUrl = partnerName && project.partnerUrl ? project.partnerUrl : "";

  return (
    <section className="section featured" id="featured-project">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={formatSectionEyebrow(sectionNumber, t.featured.eyebrow)}
            title={t.featured.title}
          />
        </Reveal>
        <div className="featured__grid">
          <Reveal className="featured__visual">
            {coverImageUrl ? (
              <div
                className="game-scene game-scene--image"
                style={{ aspectRatio: "16 / 9" }}
              >
                <ProjectCoverMedia
                  src={coverImageUrl}
                  alt={title}
                  className="project-cover-img"
                  fit="contain"
                  posterOffsetSeconds={project.posterOffsetSeconds}
                />
              </div>
            ) : (
              <div className="game-scene" role="img" aria-label={`${t.common.coverPlaceholderFor} ${title}`}>
                <ProjectPlaceholderCover
                  title={title}
                  category={category}
                  year={year}
                  slug={project?.slug ?? "featured-project"}
                  variant="featured"
                />
              </div>
            )}
            <div className="featured__meta">
              <span><Sparkles size={14} /> {t.featured.badge}</span>
              <span>{year} · {stageLabel}</span>
            </div>
          </Reveal>
          <Reveal className="featured__content" delay={0.12}>
            <p className="eyebrow">{category}</p>
            <h3>{title}</h3>
            <p className="featured__lead">{description}</p>
            <dl className="project-facts">
              <div><dt>{t.featured.role}</dt><dd>{role}</dd></div>
              <div><dt>{t.featured.status}</dt><dd>{stageLabel}</dd></div>
              <div><dt>{t.featured.year}</dt><dd>{year}</dd></div>
              {contextLabel && (
                <div>
                  <dt>{t.featured.context}</dt>
                  <dd>{contextLabel}</dd>
                </div>
              )}
              {partnerName && (
                <div>
                  <dt>{t.featured.partner}</dt>
                  <dd>
                    {partnerUrl ? (
                      <a
                        className="project-facts__link"
                        href={partnerUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {partnerName} <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    ) : (
                      partnerName
                    )}
                  </dd>
                </div>
              )}
            </dl>
            <div className="badge-list">
              {technologies.map((item) => (
                <TechnologyBadge key={item}>{item}</TechnologyBadge>
              ))}
            </div>
            <div className="featured__actions">
              <Link
                className="button button--primary"
                href={caseStudyHref}
                onClick={() =>
                  trackEvent({ eventType: "project_click", target: project.slug })
                }
              >
                {t.featured.viewCaseStudy} <ArrowUpRight size={18} />
              </Link>
              {repoUrl && (
                <a
                  className="button button--secondary"
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackEvent({ eventType: "project_click", target: `${project.slug}:repo` })
                  }
                >
                  <GitBranch size={18} /> {t.featured.viewRepo}
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
