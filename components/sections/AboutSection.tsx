"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const defaultStatuses = [
  "Informatics Student",
  "Based in Indonesia",
  "Open for Internship",
  "Open for Freelance",
  "Open for Collaboration",
];

type AboutSectionProps = {
  profile?: SiteProfileData;
};

export function AboutSection({ profile }: AboutSectionProps) {
  const aboutText =
    profile?.aboutText ??
    "Saya adalah mahasiswa Informatika yang senang mengubah ide menjadi produk interaktif melalui game development, desain visual, frontend technology, dan workflow berbantuan AI. Saya terus mempelajari teknologi baru dan menerapkannya melalui proyek nyata.";
  const locationLabel = profile?.locationLabel ?? "Indonesia / GMT+7";
  const statuses = profile && profile.statuses.length > 0 ? profile.statuses : defaultStatuses;

  return (
    <section className="section about" id="about">
      <div className="container about__grid">
        <Reveal>
          <SectionHeading eyebrow="06 / About" title="A Little About Me" />
          <p className="about__text">{aboutText}</p>
          <a className="button button--secondary" href="#contact">
            More About Me <ArrowUpRight size={18} />
          </a>
        </Reveal>
        <Reveal className="about__aside" delay={0.12}>
          <div className="about__location">
            <MapPin size={20} />
            <div><span>Current base</span><strong>{locationLabel}</strong></div>
          </div>
          <div className="status-list">
            {statuses.map((status, index) => (
              <span key={status}><i className={index > 1 ? "available" : ""} />{status}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
