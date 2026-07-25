"use client";

import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";

const links = [
  ["Home", "home"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Process", "process"],
  ["About", "about"],
  ["Contact", "contact"],
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -65%", threshold: [0.05, 0.2, 0.5] },
    );

    links.forEach(([, id]) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <div className="navbar__inner">
        <a className="wordmark" href="#home" aria-label="Nazar, back to home">
          Nazar<span>.</span>
        </a>
        <nav className="navbar__links" aria-label="Primary navigation">
          {links.map(([label, id]) => (
            <a key={id} className={active === id ? "active" : ""} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <a className="button button--small button--secondary navbar__cv" href="/nazar-cv-placeholder.pdf" download>
          <Download size={16} aria-hidden="true" />
          Download CV
        </a>
        <button
          className="icon-button navbar__menu"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile navigation">
          {links.map(([label, id]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
          <a href="/nazar-cv-placeholder.pdf" download onClick={() => setMenuOpen(false)}>
            Download CV
          </a>
        </nav>
      )}
    </header>
  );
}
