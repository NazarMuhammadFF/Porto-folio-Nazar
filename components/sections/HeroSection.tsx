"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowDownRight, BriefcaseBusiness, Download, GitBranch, Mail } from "lucide-react";
import { trackEvent } from "../../lib/analytics-client";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { usePreferences } from "../providers/PreferencesProvider";
import { PixelCanvas } from "../ui/PixelCanvas";
import { HeroNAnatomy } from "./HeroNAnatomy";

const roles = ["Game Developer", "UI/UX Designer", "AI Developer", "Frontend Developer"];
const DARK_PIXEL_COLORS = ["#f8fafc", "#e2e8f0", "#cbd5e1", "#93c5fd"];
const LIGHT_PIXEL_COLORS = ["#3b5bfd", "#6c8cff", "#64748b", "#0f172a"];

type HeroSectionProps = {
  profile?: SiteProfileData;
};

export function HeroSection({ profile }: HeroSectionProps) {
  const { locale, theme, t } = usePreferences();
  const [roleIndex, setRoleIndex] = useState(0);
  const [portraitActive, setPortraitActive] = useState(false);
  const reducedMotion = useReducedMotion();

  const greeting = locale === "id" ? t.hero.greeting : (profile?.heroGreeting ?? t.hero.greeting);
  const headline = locale === "id" ? t.hero.headline : (profile?.heroHeadline ?? t.hero.headline);
  const highlight = locale === "id" ? t.hero.highlight : (profile?.heroHighlight ?? t.hero.highlight);
  const description = t.hero.description;
  const cvUrl =
    profile?.cvUrl && profile.cvUrl !== "/nazar-cv-placeholder.pdf"
      ? profile.cvUrl
      : null;
  const isExternalCv = Boolean(cvUrl && /^https?:\/\//i.test(cvUrl));
  const githubUrl = profile?.githubUrl || "https://github.com/";
  const linkedinUrl = profile?.linkedinUrl || "https://linkedin.com/";
  const email = profile?.email || "nmuhammadfikrifadillah@gmail.com";
  const avatarUrl = profile?.avatarUrl && profile.avatarUrl !== "#" ? profile.avatarUrl : null;
  const pixelColors = theme === "light" ? LIGHT_PIXEL_COLORS : DARK_PIXEL_COLORS;

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setRoleIndex((current) => (current + 1) % roles.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <section className="hero" id="home">
      <div className="hero__grid container">
        <div className="hero__content">
          <p className="hero__hello">{greeting}</p>
          <h1>{headline} <span>{highlight}</span></h1>
          <div className="role-line" aria-live="polite">
            <span className="role-line__label">{t.hero.currentlyLabel}</span>
            <span className="role-line__window">
              <AnimatePresence mode="sync" initial={false}>
                <motion.strong
                  key={roles[roleIndex]}
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -18 }}
                  transition={{ duration: 0.35 }}
                >
                  {roles[roleIndex]}
                </motion.strong>
              </AnimatePresence>
            </span>
          </div>
          <p className="hero__description">{description}</p>
          <div className="hero__actions">
            <a className="button button--primary" href="#projects">
              {t.hero.exploreWork} <ArrowDownRight size={18} />
            </a>
            {cvUrl && (
              <a
                className="button button--secondary"
                href={cvUrl}
                target={isExternalCv ? "_blank" : undefined}
                rel={isExternalCv ? "noreferrer" : undefined}
                download={isExternalCv ? undefined : true}
                onClick={() => trackEvent({ eventType: "cv_download", target: "hero_cv" })}
              >
                <Download size={18} /> {t.hero.downloadCv}
              </a>
            )}
          </div>
          <div className="hero__socials" aria-label="Social links">
            <span>{t.hero.findMeOn}</span>
            <a
              href={githubUrl}
              aria-label="GitHub"
              onClick={() => trackEvent({ eventType: "contact_click", target: "github" })}
            >
              <GitBranch size={19} />
            </a>
            <a
              href={linkedinUrl}
              aria-label="LinkedIn"
              onClick={() => trackEvent({ eventType: "contact_click", target: "linkedin" })}
            >
              <BriefcaseBusiness size={19} />
            </a>
            <a
              href={`mailto:${email}`}
              aria-label="Email"
              onClick={() => trackEvent({ eventType: "contact_click", target: "email" })}
            >
              <Mail size={19} />
            </a>
          </div>
        </div>

        <div className="hero__portrait" aria-label={`Profile card for ${profile?.displayName ?? "Nazar"}`}>
          <div className="portrait__offset" />
          <div
            className={`portrait__frame ${portraitActive ? "is-hovered" : ""} ${avatarUrl ? "has-photo" : ""}`}
            tabIndex={0}
            onMouseEnter={() => setPortraitActive(true)}
            onMouseLeave={() => setPortraitActive(false)}
            onFocus={() => setPortraitActive(true)}
            onBlur={() => setPortraitActive(false)}
          >
            <div className="portrait__stage">
              <HeroNAnatomy active={portraitActive} hasPhoto={Boolean(avatarUrl)} />
              {avatarUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={profile?.fullName ?? profile?.displayName ?? "Nazar"}
                  className="portrait__photo"
                />
              )}
              <PixelCanvas
                active={portraitActive}
                colors={pixelColors}
                gap={14}
                maxSize={7}
                speed={22}
                revealSrc={avatarUrl}
                className="portrait__pixels"
              />
            </div>
            <div className="portrait__caption">
              <span>{t.hero.basedIn}</span>
              <strong>{t.hero.openToBuild}</strong>
            </div>
          </div>
          <span className="tool-chip tool-chip--unity">Unity</span>
          <span className="tool-chip tool-chip--figma">Figma</span>
          <span className="tool-chip tool-chip--next">Next.js</span>
          <span className="tool-chip tool-chip--ai">AI Tools</span>
        </div>
      </div>
      <div className="container hero__index">
        <span>NMFF / PORTFOLIO 2026</span>
        <span>{t.hero.scrollToExplore}</span>
      </div>
    </section>
  );
}
