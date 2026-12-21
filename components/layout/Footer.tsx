"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, BriefcaseBusiness, GitBranch, Mail } from "lucide-react";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { usePreferences } from "../providers/PreferencesProvider";

type FooterProps = {
  profile?: SiteProfileData;
};

export function Footer({ profile }: FooterProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { t } = usePreferences();
  const githubUrl = profile?.githubUrl || "https://github.com/";
  const linkedinUrl = profile?.linkedinUrl || "https://linkedin.com/";
  const email = profile?.email || "nmuhammadfikrifadillah@gmail.com";
  const fullName = profile?.fullName || "Nazar Muhammad Fikri Fadillah";

  return (
    <footer className="footer">
      <div className="container footer__top">
        <Link className="wordmark" href={isHome ? "#home" : "/"}>
          {profile?.displayName ?? "Nazar"}<span>.</span>
        </Link>
        <div className="footer__disciplines">
          <span>Game Development</span>
          <span>UI/UX Design</span>
          <span>AI Development</span>
          <span>Frontend Development</span>
        </div>
        <div className="footer__socials">
          <a href={githubUrl} aria-label="GitHub" target="_blank" rel="noreferrer"><GitBranch size={18} /></a>
          <a href={linkedinUrl} aria-label="LinkedIn" target="_blank" rel="noreferrer"><BriefcaseBusiness size={18} /></a>
          <a href={`mailto:${email}`} aria-label="Email"><Mail size={18} /></a>
        </div>
      </div>
      <div className="container footer__bottom">
        <p>© 2026 {fullName}.</p>
        <a
          className="back-to-top"
          href={isHome ? "#home" : "#top"}
          aria-label={t.footer.backToTop}
          onClick={(event) => {
            if (!isHome) {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <ArrowUp size={17} />
        </a>
      </div>
    </footer>
  );
}
