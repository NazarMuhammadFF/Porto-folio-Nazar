"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Download, Globe, Menu, Moon, Sun, X } from "lucide-react";
import { NAV_SECTION_IDS, sanitizeSectionOrder } from "../../lib/admin-validation";
import { trackEvent } from "../../lib/analytics-client";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import type { HomeSectionId } from "../../types/portfolio";
import { usePreferences } from "../providers/PreferencesProvider";

type NavbarProps = {
  profile?: SiteProfileData;
};

export function Navbar({ profile }: NavbarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { locale, theme, t, toggleLocale, toggleTheme } = usePreferences();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");

  const getNavHref = (id: string) =>
    isHome ? `#${id}` : id === "home" ? "/" : `/#${id}`;
  const currentActive = isHome
    ? active
    : pathname?.startsWith("/projects/")
      ? "projects"
      : "";

  const cvUrl =
    profile?.cvUrl && profile.cvUrl !== "/nazar-cv-placeholder.pdf"
      ? profile.cvUrl
      : null;
  const isExternalCv = Boolean(cvUrl && /^https?:\/\//i.test(cvUrl));

  const orderedNavIds = useMemo(() => {
    const ordered = sanitizeSectionOrder(profile?.sectionOrder);
    return ordered.filter((id): id is (typeof NAV_SECTION_IDS)[number] =>
      NAV_SECTION_IDS.includes(id),
    );
  }, [profile?.sectionOrder]);

  const navLabels: Record<HomeSectionId, string> = {
    skills: t.nav.skills,
    featured: t.nav.projects,
    projects: t.nav.projects,
    process: t.nav.process,
    about: t.nav.about,
    contact: t.nav.contact,
  };

  const links: Array<readonly [string, string]> = [
    [t.nav.home, "home"],
    ...orderedNavIds.map((id) => [navLabels[id], id] as const),
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!isHome) {
      return () => {
        window.removeEventListener("scroll", onScroll);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -65%", threshold: [0.05, 0.2, 0.5] },
    );

    ["home", ...orderedNavIds].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [isHome, orderedNavIds]);

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <div className="navbar__inner">
        <Link className="wordmark" href={isHome ? "#home" : "/"} aria-label={`${profile?.displayName ?? "Nazar"}, ${t.common.backHome}`}>
          {profile?.displayName ?? "Nazar"}<span>.</span>
        </Link>
        <nav className="navbar__links" aria-label={t.common.primaryNav}>
          {links.map(([label, id]) => (
            <Link key={id} className={currentActive === id ? "active" : ""} href={getNavHref(id)}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="navbar__controls">
          <button
            type="button"
            className="navbar__pill-btn"
            onClick={toggleLocale}
            aria-label={t.common.switchLangAria}
            title={t.common.switchLangTitle}
          >
            <Globe size={14} aria-hidden="true" />
            <span>{locale.toUpperCase()}</span>
          </button>
          <button
            type="button"
            className="icon-button navbar__theme-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.common.switchThemeLightAria : t.common.switchThemeDarkAria}
            title={theme === "dark" ? t.common.lightLabel : t.common.darkLabel}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          {cvUrl && (
            <a
              className="button button--small button--secondary navbar__cv"
              href={cvUrl}
              target={isExternalCv ? "_blank" : undefined}
              rel={isExternalCv ? "noreferrer" : undefined}
              download={isExternalCv ? undefined : true}
              onClick={() => trackEvent({ eventType: "cv_download", target: "navbar_cv" })}
            >
              <Download size={16} aria-hidden="true" />
              {t.nav.downloadCv}
            </a>
          )}
        </div>
        <button
          className="icon-button navbar__menu"
          type="button"
          aria-label={menuOpen ? t.common.closeMenu : t.common.openMenu}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {menuOpen && (
        <nav className="mobile-menu" aria-label={t.common.mobileNav}>
          {links.map(([label, id]) => (
            <Link key={id} href={getNavHref(id)} onClick={() => setMenuOpen(false)}>
              {label}
            </Link>
          ))}
          <div className="mobile-menu__prefs">
            <button type="button" className="navbar__pill-btn" onClick={toggleLocale}>
              <Globe size={14} aria-hidden="true" />
              <span>{locale === "en" ? "Bahasa Indonesia" : "English"}</span>
            </button>
            <button type="button" className="navbar__pill-btn" onClick={toggleTheme}>
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === "dark" ? t.common.lightLabel : t.common.darkLabel}</span>
            </button>
          </div>
          {cvUrl && (
            <a
              href={cvUrl}
              target={isExternalCv ? "_blank" : undefined}
              rel={isExternalCv ? "noreferrer" : undefined}
              download={isExternalCv ? undefined : true}
              onClick={() => {
                trackEvent({ eventType: "cv_download", target: "navbar_mobile_cv" });
                setMenuOpen(false);
              }}
            >
              {t.nav.downloadCv}
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
