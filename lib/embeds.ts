const BEHANCE_HOSTNAMES = new Set(["www.behance.net", "behance.net"]);
const BEHANCE_EMBED_PATH_RE = /^\/embed\/project\/(\d+)\/?$/;
const BEHANCE_GALLERY_PATH_RE = /^\/gallery\/(\d+)(?:\/|$)/;
const BEHANCE_EMBED_URL_RE =
  /^https:\/\/(?:www\.)?behance\.net\/embed\/project\/(\d+)\/?(?:\?ilo0=[01])?$/;
const IFRAME_SNIPPET_RE = /^<iframe\b([^>]*)(?:\/>|>(?:\s*<\/iframe>)?)$/i;
const IFRAME_BLOCK_RE = /<iframe\b[^>]*\/>|<iframe\b[^>]*>\s*<\/iframe>|<iframe\b[^>]*>/gi;
const SRC_ATTR_RE =
  /(?:^|\s)src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
const CONTROL_OR_BACKSLASH_RE = /[\u0000-\u001f\u007f\\]/;

function decodeMinimalHtmlEntities(value: string): string {
  return value.replaceAll("&amp;", "&");
}

function parseRawBehanceUrl(
  rawUrl: string,
): { id: string; embedUrl: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || CONTROL_OR_BACKSLASH_RE.test(trimmed)) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (!BEHANCE_HOSTNAMES.has(parsed.hostname)) return null;
  if (parsed.username || parsed.password || parsed.port) return null;

  const embedMatch = BEHANCE_EMBED_PATH_RE.exec(parsed.pathname);
  if (embedMatch) {
    const id = embedMatch[1];
    const ilo0Param = parsed.searchParams.get("ilo0");
    const ilo0 = ilo0Param === "0" ? "0" : "1";
    return {
      id,
      embedUrl: `https://www.behance.net/embed/project/${id}?ilo0=${ilo0}`,
    };
  }

  const galleryMatch = BEHANCE_GALLERY_PATH_RE.exec(parsed.pathname);
  if (galleryMatch) {
    const id = galleryMatch[1];
    return {
      id,
      embedUrl: `https://www.behance.net/embed/project/${id}?ilo0=1`,
    };
  }

  return null;
}

function extractIframeSrc(snippet: string): string | null {
  const match = IFRAME_SNIPPET_RE.exec(snippet);
  if (!match) return null;

  const attrs = match[1];
  const srcMatches: string[] = [];
  SRC_ATTR_RE.lastIndex = 0;

  let attrMatch: RegExpExecArray | null;
  while ((attrMatch = SRC_ATTR_RE.exec(attrs)) !== null) {
    const value = attrMatch[1] ?? attrMatch[2] ?? attrMatch[3] ?? "";
    srcMatches.push(decodeMinimalHtmlEntities(value.trim()));
  }

  if (srcMatches.length !== 1 || !srcMatches[0]) return null;
  return srcMatches[0];
}

/**
 * Accepts a Behance embed iframe snippet, direct embed URL, or public gallery URL,
 * and normalizes it to a strict allowlisted `https://www.behance.net/embed/project/<id>?ilo0=<0|1>` URL.
 * Returns `null` for any invalid or non-allowlisted input.
 */
export function normalizeBehanceEmbedUrl(input: string): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 2000) return null;

  if (trimmed.includes("<") || trimmed.includes(">")) {
    const src = extractIframeSrc(trimmed);
    if (!src) return null;
    return parseRawBehanceUrl(src)?.embedUrl ?? null;
  }

  return parseRawBehanceUrl(trimmed)?.embedUrl ?? null;
}

/**
 * Returns true only for direct allowlisted Behance embed URLs (not raw HTML snippets or gallery pages).
 */
export function isBehanceEmbedUrl(url: string): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || CONTROL_OR_BACKSLASH_RE.test(trimmed)) return false;
  if (!BEHANCE_EMBED_URL_RE.test(trimmed)) return false;

  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" &&
      BEHANCE_HOSTNAMES.has(parsed.hostname) &&
      !parsed.username &&
      !parsed.password &&
      !parsed.port &&
      BEHANCE_EMBED_PATH_RE.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

export function getBehanceProjectId(url: string): string | null {
  const normalized = normalizeBehanceEmbedUrl(url);
  if (!normalized) return null;
  const match = BEHANCE_EMBED_URL_RE.exec(normalized);
  return match ? match[1] : null;
}

export function getBehanceGalleryUrl(url: string): string | null {
  const id = getBehanceProjectId(url);
  return id ? `https://www.behance.net/gallery/${id}/` : null;
}

export function isBehanceEmbedLikeInput(input: string): boolean {
  if (typeof input !== "string") return false;
  const trimmed = input.trim();
  if (!trimmed) return false;
  return (
    /<iframe\b/i.test(trimmed) ||
    /behance\.net\/embed\/project\//i.test(trimmed) ||
    /^https?:\/\/(?:www\.)?behance\.net\/gallery\//i.test(trimmed) ||
    isBehanceEmbedUrl(trimmed)
  );
}

function splitNonIframeSegment(segment: string): string[] {
  return segment
    .split(/\r?\n/)
    .flatMap((line) => line.split(/,(?=\s*(?:[a-z][a-z0-9+.-]*:|\/|<))/i))
    .map((item) => item.trim().replace(/^,+|,+$/g, "").trim())
    .filter(Boolean);
}

/**
 * Splits a gallery text input into individual entries without splitting inside `<iframe>` tags
 * or inside Cloudinary comma-separated transformation segments.
 */
export function splitGalleryEntries(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }

  if (typeof value !== "string") return [];

  const entries: string[] = [];
  let cursor = 0;
  IFRAME_BLOCK_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = IFRAME_BLOCK_RE.exec(value)) !== null) {
    const before = value.slice(cursor, match.index);
    if (before) {
      entries.push(...splitNonIframeSegment(before));
    }
    entries.push(match[0].trim());
    cursor = match.index + match[0].length;
  }

  const tail = value.slice(cursor);
  if (tail) {
    entries.push(...splitNonIframeSegment(tail));
  }

  return entries;
}
