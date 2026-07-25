"use client";

import { Blocks, CheckCircle2, Compass, PencilRuler, Search, Wrench } from "lucide-react";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const steps = [
  { title: "Understand", description: "Understanding the problem, users, and project objectives.", icon: Search },
  { title: "Plan", description: "Defining features, priorities, user flows, and project direction.", icon: Compass },
  { title: "Design", description: "Creating wireframes, prototypes, and a consistent visual system.", icon: PencilRuler },
  { title: "Build", description: "Turning the planned experience into a functional product.", icon: Blocks },
  { title: "Test", description: "Checking functionality, usability, and the overall user experience.", icon: CheckCircle2 },
  { title: "Improve", description: "Refining the product based on testing and feedback.", icon: Wrench },
];

export function ProcessSection() {
  return (
    <section className="section process" id="process">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow="04 / Method" title="How I Turn Ideas Into Products" />
        </Reveal>
        <div className="process__line" aria-hidden="true" />
        <div className="process__grid">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.title} delay={index * 0.07}>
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
