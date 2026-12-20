"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { usePreferences } from "../providers/PreferencesProvider";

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
  const { locale, t } = usePreferences();
  const aboutText = t.about.description;
  const locationLabel = profile?.locationLabel ?? "Indonesia / GMT+7";
  const statuses =
    locale === "id"
      ? t.about.statuses
      : profile && profile.statuses.length > 0
        ? profile.statuses
        : defaultStatuses;

  return (
    <section className="section about" id="about">
      <div className="container about__grid">
        <Reveal>
          <SectionHeading eyebrow={t.about.eyebrow} title={t.about.title} />
          <p className="about__text">{aboutText}</p>
          <a className="button button--secondary" href="#contact">
            {t.about.moreAboutMe} <ArrowUpRight size={18} />
          </a>
        </Reveal>
        <Reveal className="about__aside" delay={0.12}>
          <div className="about__location">
            <MapPin size={20} />
            <div><span>{t.about.currentBase}</span><strong>{locationLabel}</strong></div>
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
