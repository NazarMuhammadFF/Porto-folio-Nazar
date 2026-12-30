"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, BriefcaseBusiness, Download, GitBranch, Mail } from "lucide-react";
import { isPlaceholderSocialUrl } from "../../lib/admin-validation";
import { trackEvent } from "../../lib/analytics-client";
import { buildMailtoHref } from "../../lib/contact-links";
import { pickLocalizedText } from "../../lib/i18n-content";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { usePreferences } from "../providers/PreferencesProvider";
import { PixelCanvas } from "../ui/PixelCanvas";
import { HeroNAnatomy } from "./HeroNAnatomy";

const DARK_PIXEL_COLORS = ["#f8fafc", "#e2e8f0", "#cbd5e1", "#93c5fd"];
const LIGHT_PIXEL_COLORS = ["#3b5bfd", "#6c8cff", "#64748b", "#0f172a"];

const HOVER_MEDIA_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeHoverMedia(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia(HOVER_MEDIA_QUERY);
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
  }
  mq.addListener(callback);
  return () => mq.removeListener(callback);
}

function getHoverMediaSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(HOVER_MEDIA_QUERY).matches;
}

const getServerHoverFalse = () => false;

type HeroSectionProps = {
  profile?: SiteProfileData;
};

export function HeroSection({ profile }: HeroSectionProps) {
  const { locale, theme, t } = usePreferences();
  const [roleIndex, setRoleIndex] = useState(0);
  const [isPortraitHovered, setIsPortraitHovered] = useState(false);
  const [isPortraitFocused, setIsPortraitFocused] = useState(false);
  const [isTapOpen, setIsTapOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const canHover = useSyncExternalStore(
    subscribeHoverMedia,
    getHoverMediaSnapshot,
    getServerHoverFalse,
  );

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const portraitOpacity = useTransform(scrollYProgress, [0, 0.88], [1, 0.15]);
  const indexOpacity = useTransform(scrollYProgress, [0, 0.32], [1, 0]);

  const portraitActive = canHover
    ? isPortraitHovered || isPortraitFocused
    : isTapOpen;

  const roles = t.hero.roles;
  const greeting = pickLocalizedText(
    profile?.heroGreeting ?? t.hero.greeting,
    profile?.translations,
    locale,
    "heroGreeting",
  );
  const headline = pickLocalizedText(
    profile?.heroHeadline ?? t.hero.headline,
    profile?.translations,
    locale,
    "heroHeadline",
  );
  const highlight = pickLocalizedText(
    profile?.heroHighlight ?? t.hero.highlight,
    profile?.translations,
    locale,
    "heroHighlight",
  );
  const description = pickLocalizedText(
    profile?.heroDescription || t.hero.description,
    profile?.translations,
    locale,
    "heroDescription",
  );
  const cvUrl =
    profile?.cvUrl && profile.cvUrl !== "/nazar-cv-placeholder.pdf"
      ? profile.cvUrl
      : null;
  const isExternalCv = Boolean(cvUrl && /^https?:\/\//i.test(cvUrl));
  const githubUrl = !isPlaceholderSocialUrl(profile?.githubUrl) ? profile!.githubUrl.trim() : null;
  const linkedinUrl = !isPlaceholderSocialUrl(profile?.linkedinUrl)
    ? profile!.linkedinUrl.trim()
    : null;
  const email = profile?.email || "nmuhammadfikrifadillah@gmail.com";
  const avatarUrl = profile?.avatarUrl && profile.avatarUrl !== "#" ? profile.avatarUrl : null;
  const pixelColors = theme === "light" ? LIGHT_PIXEL_COLORS : DARK_PIXEL_COLORS;

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setRoleIndex((current) => (current + 1) % roles.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [reducedMotion, roles.length]);

  useEffect(() => {
    const target = portraitRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (!visible) {
          setIsTapOpen(false);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (canHover || !isTapOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const frame = portraitFrameRef.current;
      if (!frame) return;
      if (event.target instanceof Node && !frame.contains(event.target)) {
        setIsTapOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsTapOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [canHover, isTapOpen]);

  function handlePortraitPointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (!canHover || event.pointerType !== "mouse") return;
    setIsPortraitHovered(true);
  }

  function handlePortraitPointerLeave(event: ReactPointerEvent<HTMLDivElement>) {
    if (!canHover || event.pointerType !== "mouse") return;
    setIsPortraitHovered(false);
  }

  function handlePortraitFocus(event: FocusEvent<HTMLDivElement>) {
    if (!canHover) return;
    try {
      setIsPortraitFocused(event.currentTarget.matches(":focus-visible"));
    } catch {
      setIsPortraitFocused(false);
    }
  }

  function handlePortraitBlur() {
    setIsPortraitFocused(false);
  }

  function handlePortraitClick() {
    if (canHover) return;
    setIsTapOpen((current) => !current);
  }

  function handlePortraitKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      setIsTapOpen(false);
      setIsPortraitFocused(false);
      event.currentTarget.blur();
      return;
    }
    if (!canHover && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      setIsTapOpen((current) => !current);
    }
  }

  const enterEase = [0.22, 1, 0.36, 1] as const;

  return (
    <section ref={heroRef} className="hero" id="home">
      <div className="hero__grid container">
        <motion.div
          className="hero__content"
          style={reducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        >
          <motion.p
            className="hero__hello"
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.04, ease: enterEase }}
          >
            {greeting}
          </motion.p>
          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.1, ease: enterEase }}
          >
            {headline} <span>{highlight}</span>
          </motion.h1>
          <motion.div
            className="role-line"
            aria-live="polite"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.18, ease: enterEase }}
          >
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
          </motion.div>
          <motion.p
            className="hero__description"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.24, ease: enterEase }}
          >
            {description}
          </motion.p>
          <motion.div
            className="hero__actions"
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: enterEase }}
          >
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
          </motion.div>
          <motion.div
            className="hero__socials"
            aria-label={t.common.socialLinks}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.36, ease: enterEase }}
          >
            <span>{t.hero.findMeOn}</span>
            {githubUrl && (
              <a
                href={githubUrl}
                aria-label="GitHub"
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent({ eventType: "contact_click", target: "github" })}
              >
                <GitBranch size={19} />
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                aria-label="LinkedIn"
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent({ eventType: "contact_click", target: "linkedin" })}
              >
                <BriefcaseBusiness size={19} />
              </a>
            )}
            <a
              href={buildMailtoHref(email, { locale, recipientName: profile?.displayName })}
              aria-label="Email"
              onClick={() => trackEvent({ eventType: "contact_click", target: "email" })}
            >
              <Mail size={19} />
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          ref={portraitRef}
          className="hero__portrait"
          aria-label={`${t.common.profileCardFor} ${profile?.displayName ?? "Nazar"}`}
          style={
            reducedMotion
              ? undefined
              : { y: portraitY, scale: portraitScale, opacity: portraitOpacity }
          }
        >
          <motion.div
            className="portrait__motion"
            initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.68, delay: 0.16, ease: enterEase }}
          >
            <div className="portrait__offset" />
            <div
              ref={portraitFrameRef}
              className={`portrait__frame ${portraitActive ? "is-hovered" : ""} ${avatarUrl ? "has-photo" : ""}`}
              data-active={portraitActive ? "true" : "false"}
              data-interaction-mode={canHover ? "hover" : "tap"}
              tabIndex={0}
              role={canHover ? undefined : "button"}
              aria-pressed={canHover ? undefined : isTapOpen}
              aria-label={
                canHover
                  ? undefined
                  : `${t.common.profileCardFor} ${profile?.displayName ?? "Nazar"}`
              }
              onPointerEnter={handlePortraitPointerEnter}
              onPointerLeave={handlePortraitPointerLeave}
              onFocus={handlePortraitFocus}
              onBlur={handlePortraitBlur}
              onClick={handlePortraitClick}
              onKeyDown={handlePortraitKeyDown}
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
          </motion.div>
        </motion.div>
      </div>
      <motion.div
        className="container hero__index"
        style={reducedMotion ? undefined : { opacity: indexOpacity }}
      >
        <motion.span
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.42, ease: enterEase }}
        >
          {t.hero.indexTag}
        </motion.span>
      </motion.div>
    </section>
  );
}
