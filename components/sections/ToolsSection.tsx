"use client";

import { Code2, DraftingCompass, Gamepad2, Sparkles, Waypoints } from "lucide-react";
import { toolGroups as defaultToolGroups } from "../../data/portfolio";
import type { ToolGroup } from "../../lib/portfolio-repository";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { usePreferences } from "../providers/PreferencesProvider";

const icons = [Gamepad2, DraftingCompass, Code2, Waypoints, Sparkles];

type ToolsSectionProps = {
  toolGroups?: ToolGroup[];
};

export function ToolsSection({ toolGroups = defaultToolGroups }: ToolsSectionProps) {
  const { t } = usePreferences();

  return (
    <section className="section tools" id="tools">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={t.tools.eyebrow}
            title={t.tools.title}
            description={t.tools.description}
          />
        </Reveal>
        <div className="tools__grid">
          {toolGroups.map((group, index) => {
            const Icon = icons[index % icons.length];
            return (
              <Reveal key={group.label} delay={index * 0.06}>
                <article className="tool-group">
                  <div className="tool-group__title">
                    <Icon size={19} /><h3>{group.label}</h3>
                  </div>
                  <div className="tool-group__items">
                    {group.items.map((item) => <span key={item}>{item}</span>)}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
