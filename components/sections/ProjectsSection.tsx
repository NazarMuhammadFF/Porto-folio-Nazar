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
import { usePreferences } from "../providers/PreferencesProvider";
import {
  getProjectContextLabel,
  getProjectContextSearchTerms,
} from "../../lib/i18n";

type ProjectItem = Project & { coverImageUrl?: string | null };

const filters: Array<"All" | ProjectCategory> = ["All", "Game", "UI/UX", "AI", "Frontend"];

type ProjectsSectionProps = {
  projects?: ProjectItem[];
};

export function ProjectsSection({ projects = defaultProjects }: ProjectsSectionProps) {
  const { locale, t } = usePreferences();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const reducedMotion = useReducedMotion();

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = projects.filter((project) => {
    const matchesCategory = filter === "All" || project.category === filter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      project.title,
      project.description,
      project.category,
      ...getProjectContextSearchTerms(project.projectContext),
      project.partnerName ?? "",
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
              eyebrow={t.projects.eyebrow}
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
              <div className="project-filters" role="group" aria-label="Filter projects">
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
        {visibleProjects.length === 0 ? (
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
            return (
              <motion.article
                layout={!reducedMotion}
                key={project.id}
                className={`project-card project-card--${project.visual}`}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
              >
                <div className="project-card__visual" aria-hidden={!project.coverImageUrl}>
                  {project.coverImageUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={project.coverImageUrl} alt={project.title} className="project-cover-img" />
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
                  <p>{project.description}</p>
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
                      {t.projects.viewProject} <ArrowUpRight size={17} />
                    </Link>
                    {project.repositoryUrl && project.repositoryUrl !== "#" && (
                      <a
                        href={project.repositoryUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${project.title} repository`}
                        onClick={() => trackEvent({ eventType: "project_click", target: `${project.slug}:repo` })}
                      >
                        <GitBranch size={18} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
        )}
      </div>
    </section>
  );
}
