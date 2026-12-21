"use client";

import Link from "next/link";
import { ArrowUpRight, GitBranch, Sparkles } from "lucide-react";
import { trackEvent } from "../../lib/analytics-client";
import type { PortfolioProject } from "../../lib/portfolio-repository";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TechnologyBadge } from "../ui/TechnologyBadge";
import { usePreferences } from "../providers/PreferencesProvider";
import { getProjectContextLabel, hasPartnerContext } from "../../lib/i18n";

type FeaturedProjectSectionProps = {
  project?: PortfolioProject;
};

export function FeaturedProjectSection({ project }: FeaturedProjectSectionProps) {
  const { locale, t } = usePreferences();
  const title = project?.title ?? "Farm Beware";
  const category = project?.category ?? "Game development / systems design";
  const description =
    project?.description ??
    "An interactive game project combining gameplay programming, game mechanics, UI/UX design, and player-focused experience design.";
  const year = project?.year ?? "2026";
  const technologies =
    project && project.technologies.length > 0
      ? project.technologies
      : ["Unity", "Godot", "C#", "GDScript", "Game Design", "UI/UX"];
  const repoUrl = project?.repositoryUrl && project.repositoryUrl !== "#" ? project.repositoryUrl : null;
  const caseStudyHref = `/projects/${project?.slug ?? "farm-beware"}`;
  const coverImageUrl = project?.coverImageUrl ?? null;
  const contextLabel = getProjectContextLabel(project?.projectContext, locale);
  const partnerName =
    hasPartnerContext(project?.projectContext) && project?.partnerName
      ? project.partnerName
      : "";
  const partnerUrl = partnerName && project?.partnerUrl ? project.partnerUrl : "";

  return (
    <section className="section featured" id="featured-project">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow={t.featured.eyebrow} title={t.featured.title} />
        </Reveal>
        <div className="featured__grid">
          <Reveal className="featured__visual">
            {coverImageUrl ? (
              <div className="game-scene game-scene--image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverImageUrl} alt={title} className="project-cover-img" />
              </div>
            ) : (
              <div className="game-scene" role="img" aria-label={`Stylized placeholder scene for ${title}`}>
                <div className="game-scene__sky" />
                <div className="game-scene__sun" />
                <div className="game-scene__mountain game-scene__mountain--back" />
                <div className="game-scene__mountain game-scene__mountain--front" />
                <div className="game-scene__ground">
                  <i /><i /><i /><i /><i /><i />
                </div>
                <div className="game-scene__player" />
                <div className="game-scene__hud">
                  <span>DAY 08</span><span>ENERGY 72</span>
                </div>
              </div>
            )}
            <div className="featured__meta">
              <span><Sparkles size={14} /> {t.featured.badge}</span>
              <span>{year} · {t.featured.inDev}</span>
            </div>
          </Reveal>
          <Reveal className="featured__content" delay={0.12}>
            <p className="eyebrow">{category}</p>
            <h3>{title}</h3>
            <p className="featured__lead">{description}</p>
            <dl className="project-facts">
              <div><dt>{t.featured.role}</dt><dd>{project?.caseStudyRole || "Game Developer"}</dd></div>
              <div><dt>{t.featured.status}</dt><dd>{t.featured.inDev}</dd></div>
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
                  trackEvent({ eventType: "project_click", target: project?.slug ?? "farm-beware" })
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
                    trackEvent({ eventType: "project_click", target: `${project?.slug ?? "farm-beware"}:repo` })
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
