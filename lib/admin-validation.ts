import type { ProjectCategory } from "../types/portfolio";

export const VALID_CATEGORIES: ProjectCategory[] = ["Game", "UI/UX", "AI", "Frontend"];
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

export function d1ErrorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected database error";
  if (message.includes("UNIQUE constraint failed: projects.slug")) {
    return Response.json({ error: "Slug proyek sudah digunakan." }, { status: 409 });
  }
  if (message.includes("unavailable")) {
    return Response.json({ error: message }, { status: 503 });
  }
  if (message.includes("no such table")) {
    return Response.json(
      {
        error:
          "Tabel D1 belum dibuat. Jalankan migrasi drizzle/0000_wakeful_jackal.sql dan drizzle/seed.sql terlebih dahulu.",
      },
      { status: 503 },
    );
  }
  return Response.json({ error: message }, { status: 500 });
}
