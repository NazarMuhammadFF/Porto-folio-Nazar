"use client";

import { ArrowUp, BriefcaseBusiness, GitBranch, Mail } from "lucide-react";
import { usePreferences } from "../providers/PreferencesProvider";

export function Footer() {
  const { t } = usePreferences();

  return (
    <footer className="footer">
      <div className="container footer__top">
        <a className="wordmark" href="#home">
          Nazar<span>.</span>
        </a>
        <div className="footer__disciplines">
          <span>Game Development</span>
          <span>UI/UX Design</span>
          <span>AI Development</span>
          <span>Frontend Development</span>
        </div>
        <div className="footer__socials">
          <a href="https://github.com/" aria-label="GitHub"><GitBranch size={18} /></a>
          <a href="https://linkedin.com/" aria-label="LinkedIn"><BriefcaseBusiness size={18} /></a>
          <a href="mailto:nmuhammadfikrifadillah@gmail.com" aria-label="Email"><Mail size={18} /></a>
        </div>
      </div>
      <div className="container footer__bottom">
        <p>© 2026 Nazar Muhammad Fikri Fadillah.</p>
        <a className="back-to-top" href="#home" aria-label={t.footer.backToTop}><ArrowUp size={17} /></a>
      </div>
    </footer>
  );
}
