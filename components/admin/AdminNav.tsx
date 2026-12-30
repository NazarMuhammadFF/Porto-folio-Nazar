"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Eye,
  FolderKanban,
  History,
  Inbox,
  LayoutDashboard,
  Moon,
  Sun,
  UserRound,
  Wrench,
} from "lucide-react";
import { usePreferences } from "../providers/PreferencesProvider";
import { LogoutButton } from "./LogoutButton";

const navItems = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Proyek", icon: FolderKanban },
  { href: "/admin/timeline", label: "Timeline", icon: History },
  { href: "/admin/profile", label: "Profil & Kontak", icon: UserRound },
  { href: "/admin/skills", label: "Skills & Tools", icon: Wrench },
  { href: "/admin/inbox", label: "Inbox", icon: Inbox },
  { href: "/admin/preview", label: "Live Preview", icon: Eye },
];

export function AdminNav({ draftPreviewActive = false }: { draftPreviewActive?: boolean }) {
  const pathname = usePathname();
  const { theme, t, toggleTheme } = usePreferences();

  return (
    <aside className="admin-sidebar" aria-label="Navigasi Dashboard Admin">
      <div className="admin-sidebar__brand">
        <span className="admin-sidebar__dot" aria-hidden="true" />
        <div>
          <strong>Nazar Admin</strong>
          <span>CMS Portofolio</span>
        </div>
      </div>

      {draftPreviewActive && (
        <Link href="/admin/preview" className="admin-sidebar__draft-badge" title="Mode preview draft sedang aktif">
          <span className="admin-sidebar__draft-dot" aria-hidden="true" />
          <span>Draft Preview</span>
        </Link>
      )}

      <nav className="admin-sidebar__nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-link ${active ? "is-active" : ""}`}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="admin-sidebar__footer">
        <button
          type="button"
          className="admin-nav-link admin-theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t.common.switchThemeLightAria : t.common.switchThemeDarkAria}
          title={theme === "dark" ? t.common.switchThemeLightAria : t.common.switchThemeDarkAria}
        >
          {theme === "dark" ? (
            <Sun size={17} aria-hidden="true" />
          ) : (
            <Moon size={17} aria-hidden="true" />
          )}
          <span>{theme === "dark" ? t.common.lightLabel : t.common.darkLabel}</span>
        </button>
        <Link className="admin-nav-link" href="/" target="_blank" rel="noreferrer">
          <ArrowUpRight size={17} aria-hidden="true" />
          <span>Lihat Situs</span>
        </Link>
        <LogoutButton />
      </div>
    </aside>
  );
}
