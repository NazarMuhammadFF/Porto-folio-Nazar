"use client";

import { Blocks, CheckCircle2, Compass, PencilRuler, Search, Wrench } from "lucide-react";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { usePreferences } from "../providers/PreferencesProvider";

const stepIcons = [Search, Compass, PencilRuler, Blocks, CheckCircle2, Wrench];

export function ProcessSection() {
  const { t } = usePreferences();

  return (
    <section className="section process" id="process">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow={t.process.eyebrow} title={t.process.title} />
        </Reveal>
        <div className="process__line" aria-hidden="true" />
        <div className="process__grid">
          {t.process.steps.map((step, index) => {
            const Icon = stepIcons[index % stepIcons.length];
            return (
              <Reveal key={`${index}-${step.title}`} delay={index * 0.07}>
                <article className="process-step">
                  <div className="process-step__index">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <Icon size={20} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
