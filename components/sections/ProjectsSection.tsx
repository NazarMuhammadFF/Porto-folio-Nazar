"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { trackEvent } from "../../lib/analytics-client";
import { projects as defaultProjects } from "../../data/portfolio";
import type { Project, ProjectCategory } from "../../types/portfolio";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TechnologyBadge } from "../ui/TechnologyBadge";

type ProjectItem = Project & { coverImageUrl?: string | null };

const filters: Array<"All" | ProjectCategory> = ["All", "Game", "UI/UX", "AI", "Frontend"];

type ProjectsSectionProps = {
  projects?: ProjectItem[];
};

export function ProjectsSection({ projects = defaultProjects }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const reducedMotion = useReducedMotion();
  const visibleProjects = filter === "All" ? projects : projects.filter((project) => project.category === filter);

  return (
    <section className="section projects" id="projects">
      <div className="container">
        <Reveal>
          <div className="projects__heading">
            <SectionHeading
              eyebrow="03 / Project Index"
              title="Selected Projects"
              description="A working archive of interactive products, interfaces, and experiments."
            />
            <div className="project-filters" role="group" aria-label="Filter projects">
              {filters.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={filter === item ? "active" : ""}
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
        <motion.div layout={!reducedMotion} className="projects__grid">
          {visibleProjects.map((project, index) => (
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
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.coverImageUrl} alt={project.title} className="project-cover-img" />
                  ) : (
                    <div className="project-card__art"><i /><i /><i /><i /></div>
                  )}
                  <span>{project.category}</span>
                </div>
                <div className="project-card__body">
                  <div className="project-card__meta">
                    <span>{project.category}</span><span>{project.year}</span>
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
                      View Project <ArrowUpRight size={17} />
                    </Link>
                    <a
                      href={project.repositoryUrl}
                      aria-label={`${project.title} repository`}
                      onClick={() => trackEvent({ eventType: "project_click", target: `${project.slug}:repo` })}
                    >
                      <GitBranch size={18} />
                    </a>
                  </div>
                </div>
              </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
