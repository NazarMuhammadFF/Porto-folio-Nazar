"use client";

import { ArrowUpRight, Bot, Gamepad2, LayoutTemplate, PanelsTopLeft } from "lucide-react";
import { skills as defaultSkills } from "../../data/portfolio";
import type { Skill } from "../../types/portfolio";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TechnologyBadge } from "../ui/TechnologyBadge";
import { usePreferences } from "../providers/PreferencesProvider";

const icons = [Gamepad2, LayoutTemplate, Bot, PanelsTopLeft];

type SkillsSectionProps = {
  skills?: Skill[];
};

export function SkillsSection({ skills = defaultSkills }: SkillsSectionProps) {
  const { t } = usePreferences();

  return (
    <section className="section skills" id="skills">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={t.skills.eyebrow}
            title={t.skills.title}
            description={t.skills.description}
          />
        </Reveal>
        <div className="skills__grid">
          {skills.map((skill, index) => {
            const Icon = icons[index % icons.length];
            return (
              <Reveal key={skill.title} delay={index * 0.08}>
                <article className={`skill-card skill-card--${skill.accent}`}>
                  <div className="skill-card__top">
                    <span>{skill.number}</span>
                    <Icon size={25} aria-hidden="true" />
                  </div>
                  <h3>{skill.title}</h3>
                  <p>{skill.description}</p>
                  <div className="badge-list">
                    {skill.technologies.map((technology) => (
                      <TechnologyBadge key={technology}>{technology}</TechnologyBadge>
                    ))}
                  </div>
                  <a href="#tools">{t.skills.explore} <ArrowUpRight size={16} /></a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
