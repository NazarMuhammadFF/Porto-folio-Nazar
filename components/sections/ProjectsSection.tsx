"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GitBranch, Search, X } from "lucide-react";
import { trackEvent } from "../../lib/analytics-client";
import { projects as defaultProjects } from "../../data/portfolio";
import type { Project, ProjectCategory } from "../../types/portfolio";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TechnologyBadge } from "../ui/TechnologyBadge";
import { ProjectPlaceholderCover } from "../ui/ProjectPlaceholderCover";
import { ProjectCoverMedia } from "../ui/ProjectCoverMedia";
import { usePreferences } from "../providers/PreferencesProvider";
import {
  getProjectContextLabel,
  getProjectContextSearchTerms,
  hasPartnerContext,
} from "../../lib/i18n";
import { pickLocalizedText } from "../../lib/i18n-content";
import { formatSectionEyebrow } from "../../lib/section-numbering";
import { useInViewActive } from "../../lib/useInViewActive";

type ProjectItem = Project & { coverImageUrl?: string | null };

function ProjectCard({
  project,
  index,
  reducedMotion,
  contextLabel,
  description,
  viewProjectLabel,
  repositorySuffix,
}: {
  project: ProjectItem;
  index: number;
  reducedMotion: boolean | null;
  contextLabel: string;
  description: string;
  viewProjectLabel: string;
  repositorySuffix: string;
}) {
  const { ref, dataAttr } = useInViewActive<HTMLElement>({
    threshold: 0.35,
    rootMargin: "-10% 0px -10% 0px",
  });

  return (
    <motion.article
      ref={ref}
      layout={!reducedMotion}
      className={`project-card project-card--${project.visual}`}
      data-inview-active={dataAttr}
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
    >
      <div className="project-card__visual" aria-hidden={!project.coverImageUrl}>
        {project.coverImageUrl ? (
          <>
            <ProjectCoverMedia
              src={project.coverImageUrl}
              alt={project.title}
              className="project-cover-img"
              posterOffsetSeconds={project.posterOffsetSeconds}
            />
            <span>{project.category}</span>
          </>
        ) : (
          <ProjectPlaceholderCover
            title={project.title}
            category={project.category}
            year={project.year}
            slug={project.slug}
            variant="card"
          />
        )}
      </div>
      <div className="project-card__body">
        <div className="project-card__meta">
          <div className="project-card__meta-tags">
            <span>{project.category}</span>
            {contextLabel && (
              <span className="project-context-pill">{contextLabel}</span>
            )}
          </div>
          <span>{project.year}</span>
        </div>
        <h3>
          <Link
            href={`/projects/${project.slug}`}
            onClick={() => trackEvent({ eventType: "project_click", target: project.slug })}
          >
            {project.title}
          </Link>
        </h3>
        <p>{description}</p>
        <div className="badge-list">
          {project.technologies.map((technology) => (
            <TechnologyBadge key={technology}>{technology}</TechnologyBadge>
          ))}
        </div>
        <div className="project-card__links">
          <Link
            href={`/projects/${project.slug}`}
            onClick={() => trackEvent({ eventType: "project_click", target: project.slug })}
          >
            {viewProjectLabel} <ArrowUpRight size={17} />
          </Link>
          {project.repositoryUrl && project.repositoryUrl !== "#" && (
            <a
              href={project.repositoryUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} ${repositorySuffix}`}
              onClick={() => trackEvent({ eventType: "project_click", target: `${project.slug}:repo` })}
            >
              <GitBranch size={18} />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

const filters: Array<"All" | ProjectCategory> = ["All", "Game", "UI/UX", "AI", "Frontend"];

type ProjectsSectionProps = {
  projects?: ProjectItem[];
  sectionNumber?: string;
};

export function ProjectsSection({
  projects = defaultProjects,
  sectionNumber,
}: ProjectsSectionProps) {
  const { locale, t } = usePreferences();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const reducedMotion = useReducedMotion();

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = projects.filter((project) => {
    const matchesCategory = filter === "All" || project.category === filter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const localizedDescription = pickLocalizedText(
      project.description,
      project.translations,
      locale,
      "description",
    );
    const includePartner = hasPartnerContext(project.projectContext);
    const partnerName = includePartner ? (project.partnerName ?? "") : "";
    const localizedPartner =
      includePartner && project.partnerName
        ? pickLocalizedText(project.partnerName, project.translations, locale, "partnerName")
        : "";
    const haystack = [
      project.title,
      project.description,
      localizedDescription,
      project.category,
      ...getProjectContextSearchTerms(project.projectContext),
      partnerName,
      localizedPartner,
      ...project.technologies,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  function resetFilters() {
    setFilter("All");
    setQuery("");
  }

  return (
    <section className="section projects" id="projects">
      <div className="container">
        <Reveal>
          <div className="projects__heading">
            <SectionHeading
              eyebrow={formatSectionEyebrow(sectionNumber, t.projects.eyebrow)}
              title={t.projects.title}
              description={t.projects.description}
            />
            <div className="project-controls">
              <div className="project-search">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.projects.searchPlaceholder}
                  aria-label={t.projects.searchPlaceholder}
                />
                {query && (
                  <button
                    type="button"
                    className="project-search__clear"
                    onClick={() => setQuery("")}
                    aria-label={t.projects.clearSearch}
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="project-filters" role="group" aria-label={t.projects.filterAria}>
                {filters.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={filter === item ? "active" : ""}
                    aria-pressed={filter === item}
                    onClick={() => setFilter(item)}
                  >
                    {item === "All" ? t.projects.all : item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
        {projects.length === 0 ? (
          <div className="projects-empty" role="status">
            <p>
              {locale === "id"
                ? "Belum ada proyek yang dipublikasikan."
                : "No published projects yet."}
            </p>
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="projects-empty" role="status">
            <p>
              {t.projects.emptyPrefix}{" "}
              <strong>{filter === "All" ? t.projects.all : filter}</strong>
              {query.trim() ? (
                <>
                  {" "}{t.projects.emptyKeyword} <strong>&ldquo;{query.trim()}&rdquo;</strong>
                </>
              ) : null}
              .
            </p>
            <button type="button" className="button button--secondary" onClick={resetFilters}>
              {t.projects.resetFilter}
            </button>
          </div>
        ) : (
        <motion.div layout={!reducedMotion} className="projects__grid">
          {visibleProjects.map((project, index) => {
            const contextLabel = getProjectContextLabel(project.projectContext, locale);
            const description = pickLocalizedText(
              project.description,
              project.translations,
              locale,
              "description",
            );
            return (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                reducedMotion={reducedMotion}
                contextLabel={contextLabel}
                description={description}
                viewProjectLabel={t.projects.viewProject}
                repositorySuffix={t.common.repositorySuffix}
              />
            );
          })}
        </motion.div>
        )}
      </div>
    </section>
  );
}
