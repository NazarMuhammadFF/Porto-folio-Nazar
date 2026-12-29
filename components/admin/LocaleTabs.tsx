"use client";

import type { ContentLocale } from "../../lib/i18n-content";

type LocaleTabsProps = {
  activeLocale: ContentLocale;
  onChange: (next: ContentLocale) => void;
  enStatus?: string;
  idStatus?: string;
  note?: string;
  label?: string;
};

export function LocaleTabs({
  activeLocale,
  onChange,
  enStatus,
  idStatus,
  note,
  label = "Bahasa Konten",
}: LocaleTabsProps) {
  return (
    <div className="admin-locale-bar">
      <div className="admin-locale-bar__top">
        <span className="admin-locale-bar__label">{label}</span>
        <div className="admin-locale-tabs" role="tablist" aria-label={label}>
          <button
            type="button"
            role="tab"
            aria-selected={activeLocale === "en"}
            className={`admin-locale-tab${activeLocale === "en" ? " is-active" : ""}`}
            onClick={() => onChange("en")}
          >
            <span>EN · English</span>
            {enStatus && <small className="admin-locale-tab__badge">{enStatus}</small>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeLocale === "id"}
            className={`admin-locale-tab${activeLocale === "id" ? " is-active" : ""}`}
            onClick={() => onChange("id")}
          >
            <span>ID · Indonesia</span>
            {idStatus && <small className="admin-locale-tab__badge">{idStatus}</small>}
          </button>
        </div>
      </div>
      {note && <p className="admin-locale-note">{note}</p>}
    </div>
  );
}
