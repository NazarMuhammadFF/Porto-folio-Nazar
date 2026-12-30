"use client";

import { useRef, type MouseEvent } from "react";
import { formatSectionEyebrow } from "../../lib/section-numbering";
import { useInViewActive } from "../../lib/useInViewActive";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { usePreferences } from "../providers/PreferencesProvider";
import { MethodIllustration } from "./MethodIllustrations";

type ProcessSectionProps = {
  sectionNumber?: string;
};

function ProcessStepCard({
  index,
  title,
  description,
}: {
  index: number;
  title: string;
  description: string;
}) {
  const { ref, dataAttr } = useInViewActive<HTMLElement>({
    threshold: 0.4,
    rootMargin: "-15% 0px -15% 0px",
  });

  return (
    <article ref={ref} className="process-step" data-inview-active={dataAttr}>
      <div className="process-step__inner">
        <MethodIllustration index={index} />
        <div className="process-step__body">
          <span className="process-step__num">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
    </article>
  );
}

export function ProcessSection({ sectionNumber }: ProcessSectionProps) {
  const { t } = usePreferences();
  const gridRef = useRef<HTMLDivElement>(null);

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll<HTMLElement>(".process-step");
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    }
  }

  return (
    <section className="section process" id="process">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={formatSectionEyebrow(sectionNumber, t.process.eyebrow)}
            title={t.process.title}
          />
        </Reveal>
        <div
          ref={gridRef}
          className="process__grid"
          onMouseMove={handleMouseMove}
        >
          {t.process.steps.map((step, index) => (
            <Reveal
              key={`${index}-${step.title}`}
              className="process__item"
              delay={index * 0.06}
            >
              <ProcessStepCard
                index={index}
                title={step.title}
                description={step.description}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
