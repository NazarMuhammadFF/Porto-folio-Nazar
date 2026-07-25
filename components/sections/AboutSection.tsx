"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const statuses = [
  "Informatics Student",
  "Based in Indonesia",
  "Open for Internship",
  "Open for Freelance",
  "Open for Collaboration",
];

export function AboutSection() {
  return (
    <section className="section about" id="about">
      <div className="container about__grid">
        <Reveal>
          <SectionHeading eyebrow="06 / About" title="A Little About Me" />
          <p className="about__text">
            Saya adalah mahasiswa Informatika yang senang mengubah ide menjadi produk
            interaktif melalui game development, desain visual, frontend technology,
            dan workflow berbantuan AI. Saya terus mempelajari teknologi baru dan
            menerapkannya melalui proyek nyata.
          </p>
          <a className="button button--secondary" href="#contact">
            More About Me <ArrowUpRight size={18} />
          </a>
        </Reveal>
        <Reveal className="about__aside" delay={0.12}>
          <div className="about__location">
            <MapPin size={20} />
            <div><span>Current base</span><strong>Indonesia / GMT+7</strong></div>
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
