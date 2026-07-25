"use client";

import { ArrowUpRight, GitBranch, Sparkles } from "lucide-react";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TechnologyBadge } from "../ui/TechnologyBadge";

export function FeaturedProjectSection() {
  return (
    <section className="section featured" id="featured-project">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow="02 / Selected Case" title="Featured Game Project" />
        </Reveal>
        <div className="featured__grid">
          <Reveal className="featured__visual">
            <div className="game-scene" role="img" aria-label="Stylized placeholder scene for the featured game project">
              <div className="game-scene__sky" />
              <div className="game-scene__sun" />
              <div className="game-scene__mountain game-scene__mountain--back" />
              <div className="game-scene__mountain game-scene__mountain--front" />
              <div className="game-scene__ground">
                <i /><i /><i /><i /><i /><i />
              </div>
              <div className="game-scene__player" />
              <div className="game-scene__hud">
                <span>DAY 08</span><span>ENERGY 72</span>
              </div>
            </div>
            <div className="featured__meta">
              <span><Sparkles size={14} /> Featured Project</span>
              <span>2026 · In Development</span>
            </div>
          </Reveal>
          <Reveal className="featured__content" delay={0.12}>
            <p className="eyebrow">Game development / systems design</p>
            <h3>Farm Beware</h3>
            <p className="featured__lead">
              An interactive game project combining gameplay programming, game mechanics,
              UI/UX design, and player-focused experience design.
            </p>
            <dl className="project-facts">
              <div><dt>Role</dt><dd>Game Developer</dd></div>
              <div><dt>Status</dt><dd>In Development</dd></div>
              <div><dt>Year</dt><dd>2026</dd></div>
            </dl>
            <div className="badge-list">
              {["Unity", "Godot", "C#", "GDScript", "Game Design", "UI/UX"].map((item) => (
                <TechnologyBadge key={item}>{item}</TechnologyBadge>
              ))}
            </div>
            <div className="featured__actions">
              <a className="button button--primary" href="#projects">View Case Study <ArrowUpRight size={18} /></a>
              <a className="button button--secondary" href="https://github.com/"><GitBranch size={18} /> View Repository</a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
