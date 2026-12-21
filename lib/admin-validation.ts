import type { HomeSectionId, ProjectCategory, ProjectContext, TimelineItemKind } from "../types/portfolio";

export const DEFAULT_SECTION_ORDER: HomeSectionId[] = [
  "skills",
  "featured",
  "projects",
  "process",
  "tools",
  "about",
  "contact",
];

export const NAV_SECTION_IDS: HomeSectionId[] = [
  "skills",
  "projects",
  "process",
  "about",
  "contact",
];

export const VALID_CATEGORIES: ProjectCategory[] = ["Game", "UI/UX", "AI", "Frontend"];
export const VALID_PROJECT_CONTEXTS: ProjectContext[] = [
  "",
  "independent",
  "internship",
  "collaboration",
];
export const VALID_TIMELINE_KINDS: TimelineItemKind[] = [
  "experience",
  "achievement",
  "certification",
  "education",
];
export const VALID_VISUALS = ["terrain", "wireframe", "network", "interface"] as const;
export const VALID_ACCENTS = ["game", "design", "ai", "frontend"] as const;
export const VALID_STATUSES = ["draft", "published"] as const;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function sanitizeString(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function sanitizeProjectContext(value: unknown): ProjectContext {
  if (typeof value !== "string") return "";
  const normalized = value.trim();
  return VALID_PROJECT_CONTEXTS.includes(normalized as ProjectContext)
    ? (normalized as ProjectContext)
    : "";
}

export function sanitizeTimelineKind(value: unknown): TimelineItemKind {
  if (typeof value !== "string") return "achievement";
  const normalized = value.trim();
  return VALID_TIMELINE_KINDS.includes(normalized as TimelineItemKind)
    ? (normalized as TimelineItemKind)
    : "achievement";
}

export function sanitizeSectionOrder(value: unknown): HomeSectionId[] {
  let raw: unknown[] = [];
  if (Array.isArray(value)) {
    raw = value;
  } else if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed)) raw = parsed;
      } catch {
        raw = [];
      }
    } else if (trimmed) {
      raw = trimmed.split(",").map((item) => item.trim());
    }
  }

  const seen = new Set<HomeSectionId>();
  const ordered: HomeSectionId[] = [];
  for (const item of raw) {
    if (
      typeof item === "string" &&
      DEFAULT_SECTION_ORDER.includes(item as HomeSectionId) &&
      !seen.has(item as HomeSectionId)
    ) {
      const id = item as HomeSectionId;
      seen.add(id);
      ordered.push(id);
    }
  }

  for (const fallback of DEFAULT_SECTION_ORDER) {
    if (!seen.has(fallback)) ordered.push(fallback);
  }

  return ordered;
}

export function sanitizeUrl(value: unknown): string {
  const raw = sanitizeString(value, 500);
  if (!raw || raw === "#") return "";
  if (raw.startsWith("/")) return raw;
  try {
    const parsed = new URL(raw);
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) {
      return raw;
    }
    return "";
  } catch {
    return "";
  }
}

export function sanitizeStringList(value: unknown, maxItems = 20): string[] {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  return items
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function sanitizeMediaKey(segments: string[]): string | null {
  if (!segments.length) return null;
  const joined = segments.join("/");
  if (
    joined.includes("..") ||
    joined.startsWith("/") ||
    !/^[a-zA-Z0-9/_\-.]+$/.test(joined)
  ) {
    return null;
  }
  return joined;
}

function extractErrorText(error: unknown): string {
  const parts: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current instanceof Error; depth += 1) {
    parts.push(current.message);
    current = (current as { cause?: unknown }).cause;
  }
  return parts.join(" | ");
}

export function d1ErrorResponse(error: unknown) {
  const detail = extractErrorText(error);
  const lower = detail.toLowerCase();

  if (lower.includes("unique constraint failed: projects.slug")) {
    return Response.json(
      { error: "Slug proyek sudah digunakan. Gunakan judul atau slug lain." },
      { status: 409 },
    );
  }
  if (lower.includes("no such table") && lower.includes("admin_settings")) {
    return Response.json(
      {
        error:
          "Fitur ganti password belum siap karena database belum diperbarui. Jalankan migrasi database terbaru terlebih dahulu, lalu coba lagi.",
      },
      { status: 503 },
    );
  }
  if (lower.includes("no such table")) {
    return Response.json(
      {
        error:
          "Database belum siap karena tabel belum lengkap. Jalankan migrasi database terbaru terlebih dahulu, lalu coba lagi.",
      },
      { status: 503 },
    );
  }
  if (lower.includes("no such column")) {
    return Response.json(
      {
        error:
          "Struktur database perlu diperbarui dengan migrasi terbaru sebelum perubahan ini bisa disimpan.",
      },
      { status: 503 },
    );
  }
  if (lower.includes("unavailable")) {
    return Response.json(
      {
        error:
          "Database sedang tidak tersedia. Pastikan koneksi Cloudflare D1 sudah aktif, lalu coba lagi.",
      },
      { status: 503 },
    );
  }

  return Response.json(
    {
      error:
        "Terjadi kendala saat menyimpan data ke database. Silakan coba lagi beberapa saat.",
    },
    { status: 500 },
  );
}
