import type { ProjectCategory } from "../../types/portfolio";
import "./project-placeholder.css";

type ProjectPlaceholderCoverProps = {
  title: string;
  category: string;
  year?: string;
  slug?: string;
  variant?: "card" | "featured" | "detail" | "compact";
};

function getAccentKey(category: string): "game" | "design" | "ai" | "frontend" {
  const normalized = category.trim().toLowerCase() as ProjectCategory | string;
  if (normalized.includes("game")) return "game";
  if (normalized.includes("ui") || normalized.includes("ux") || normalized.includes("design")) {
    return "design";
  }
  if (normalized.includes("ai")) return "ai";
  return "frontend";
}

function getMonogram(title: string): string {
  const words = title
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "PR";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function ProjectPlaceholderCover({
  title,
  category,
  year,
  slug,
  variant = "card",
}: ProjectPlaceholderCoverProps) {
  const accent = getAccentKey(category);
  const monogram = getMonogram(title);
  const shortCategory = category.split("/")[0]?.trim() || category;
  const codeLabel = (slug || title).replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-+|-+$/g, "").toUpperCase();

  return (
    <div
      className={`ppc ppc--${variant} ppc--accent-${accent}`}
      aria-hidden="true"
    >
      {/* Subtle uniform dot-grid backdrop */}
      <div className="ppc__grid" />

      {/* Identical corner registration brackets */}
      <span className="ppc__corner ppc__corner--tl" />
      <span className="ppc__corner ppc__corner--tr" />
      <span className="ppc__corner ppc__corner--bl" />
      <span className="ppc__corner ppc__corner--br" />

      {/* Top metadata bar */}
      {variant !== "compact" && (
        <div className="ppc__top">
          <span className="ppc__badge">
            <i className="ppc__dot" />
            {shortCategory}
          </span>
          {year && <span className="ppc__year">{year}</span>}
        </div>
      )}

      {/* Uniform center emblem */}
      <div className="ppc__center">
        <div className="ppc__frame">
          <span className="ppc__monogram">{monogram}</span>
          <span className="ppc__rules">
            <i />
            <i />
          </span>
        </div>
      </div>

      {/* Bottom monospace slug label */}
      {variant !== "compact" && (
        <div className="ppc__bottom">
          <span className="ppc__code">{codeLabel}</span>
          <span className="ppc__tag">COVER</span>
        </div>
      )}
    </div>
  );
}
