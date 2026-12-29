"use client";

import { Code2, DraftingCompass, Gamepad2, Sparkles, Waypoints } from "lucide-react";
import { toolGroups as defaultToolGroups } from "../../data/portfolio";
import type { ToolGroup } from "../../lib/portfolio-repository";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { usePreferences } from "../providers/PreferencesProvider";
import { pickLocalizedText } from "../../lib/i18n-content";
import { getToolAccentVars, ToolIcon } from "../ui/ToolIcon";

const icons = [Gamepad2, DraftingCompass, Code2, Waypoints, Sparkles];

type ToolsSectionProps = {
  toolGroups?: ToolGroup[];
};

export function ToolsSection({ toolGroups = defaultToolGroups }: ToolsSectionProps) {
  const { locale } = usePreferences();

  return (
    <section className="section tools" id="tools">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={locale === "id" ? "Perangkat" : "Toolkit"}
            title={locale === "id" ? "Tools yang Saya Gunakan" : "Tools I Work With"}
            description={
              locale === "id"
                ? "Stack praktis yang dipilih sesuai kebutuhan produk, bukan sekadar tren."
                : "A practical stack chosen around the product, not the trend."
            }
          />
        </Reveal>
        <div className="tools__grid">
          {toolGroups.map((group, index) => {
            const Icon = icons[index % icons.length];
            const label = pickLocalizedText(
              group.label,
              group.translations,
              locale,
              "label",
            );
            return (
              <Reveal key={group.label} delay={index * 0.06}>
                <article className="tool-group">
                  <div className="tool-group__title">
                    <Icon size={19} /><h3>{label}</h3>
                  </div>
                  <div className="tool-group__items">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="tool-pill"
                        style={getToolAccentVars(item)}
                      >
                        <ToolIcon name={item} size={14} />
                        {item}
                      </span>
                    ))}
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
