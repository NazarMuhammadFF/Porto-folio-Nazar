"use client";

import {
  skills as defaultSkills,
  toolGroups as defaultToolGroups,
} from "../../data/portfolio";
import { pickLocalizedText } from "../../lib/i18n-content";
import { formatSectionEyebrow } from "../../lib/section-numbering";
import type { ToolGroup } from "../../lib/portfolio-repository";
import type { Skill } from "../../types/portfolio";
import { DisciplineCardDeck } from "../ui/DisciplineCardDeck";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { usePreferences } from "../providers/PreferencesProvider";

type SkillsSectionProps = {
  skills?: Skill[];
  toolGroups?: ToolGroup[];
  sectionNumber?: string;
};

export function SkillsSection({
  skills = defaultSkills,
  toolGroups = defaultToolGroups,
  sectionNumber,
}: SkillsSectionProps) {
  const { locale, t } = usePreferences();
  const localizedSkills = skills.map((skill) => ({
    ...skill,
    title: pickLocalizedText(skill.title, skill.translations, locale, "title"),
    description: pickLocalizedText(
      skill.description,
      skill.translations,
      locale,
      "description",
    ),
  }));

  return (
    <section className="section skills" id="skills">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={formatSectionEyebrow(sectionNumber, t.skills.eyebrow)}
            title={t.skills.title}
            description={t.skills.description}
          />
        </Reveal>
        <Reveal delay={0.08}>
          <DisciplineCardDeck skills={localizedSkills} toolGroups={toolGroups} />
        </Reveal>
      </div>
    </section>
  );
}
