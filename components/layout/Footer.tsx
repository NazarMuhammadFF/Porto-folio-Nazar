"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, BriefcaseBusiness, GitBranch, Mail } from "lucide-react";
import { isPlaceholderSocialUrl } from "../../lib/admin-validation";
import { trackEvent } from "../../lib/analytics-client";
import { buildMailtoHref } from "../../lib/contact-links";
import type { SiteProfileData } from "../../lib/portfolio-repository";
import { usePreferences } from "../providers/PreferencesProvider";

type FooterProps = {
  profile?: SiteProfileData;
};

export function Footer({ profile }: FooterProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { locale, t } = usePreferences();
  const githubUrl = !isPlaceholderSocialUrl(profile?.githubUrl) ? profile!.githubUrl.trim() : null;
  const linkedinUrl = !isPlaceholderSocialUrl(profile?.linkedinUrl)
    ? profile!.linkedinUrl.trim()
    : null;
  const email = profile?.email || "nmuhammadfikrifadillah@gmail.com";
  const fullName = profile?.fullName || "Nazar Muhammad Fikri Fadillah";

  return (
    <footer className="footer">
      <div className="container footer__top">
        <Link className="wordmark" href={isHome ? "#home" : "/"}>
          {profile?.displayName ?? "Nazar"}<span>.</span>
        </Link>
        <div className="footer__disciplines">
          {t.footer.disciplines.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="footer__socials">
          {githubUrl && (
            <a
              href={githubUrl}
              aria-label="GitHub"
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent({ eventType: "contact_click", target: "footer_github" })}
            >
              <GitBranch size={18} />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              aria-label="LinkedIn"
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent({ eventType: "contact_click", target: "footer_linkedin" })}
            >
              <BriefcaseBusiness size={18} />
            </a>
          )}
          <a
            href={buildMailtoHref(email, { locale, recipientName: profile?.displayName })}
            aria-label="Email"
            onClick={() => trackEvent({ eventType: "contact_click", target: "footer_email" })}
          >
            <Mail size={18} />
          </a>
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
