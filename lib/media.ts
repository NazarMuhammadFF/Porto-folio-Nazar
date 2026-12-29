const VIDEO_EXTENSION_RE = /\.(mp4|webm|mov|m4v|ogv)$/i;
const IMAGE_EXTENSION_RE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;
const CLOUDINARY_VIDEO_UPLOAD_RE =
  /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)$/i;

// Videos whose opening frames show a login/splash screen use an explicit Dashboard poster frame.
export const CLOUDINARY_POSTER_OFFSETS: Record<string, string> = {
  "porto-cover-ranata-hr-v2": "so_32",
};

export type CoverMediaType = "video" | "image" | "placeholder";

function parseValidPosterOffset(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(num) || num < 0 || num > 600) return null;
  return Math.round(num);
}

export function getCoverMediaType(url?: string | null): CoverMediaType {
  const trimmed = url?.trim();
  if (!trimmed || trimmed === "#") return "placeholder";
  return isVideoMediaUrl(trimmed) ? "video" : "image";
}

export function getCloudinaryDefaultPosterOffset(url?: string | null): number {
  const trimmed = url?.trim();
  if (!trimmed) return 0;
  const match = CLOUDINARY_VIDEO_UPLOAD_RE.exec(trimmed);
  if (!match) return 0;
  const restWithQuery = match[2].split("#", 1)[0] ?? match[2];
  const restPath = restWithQuery.split("?", 1)[0] ?? restWithQuery;
  const segments = restPath.split("/").filter(Boolean);
  if (segments.length === 0) return 0;
  const baseName = segments[segments.length - 1]
    .replace(VIDEO_EXTENSION_RE, "")
    .replace(IMAGE_EXTENSION_RE, "");
  const token = CLOUDINARY_POSTER_OFFSETS[baseName] ?? "so_0";
  const parsed = Number.parseInt(token.replace(/^so_/, ""), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function getPathname(url: string): string {
  try {
    return new URL(url, "http://localhost").pathname;
  } catch {
    return url.split(/[?#]/, 1)[0] ?? "";
  }
}

export function isVideoMediaUrl(url?: string | null): boolean {
  const trimmed = url?.trim();
  if (!trimmed) return false;

  const pathname = getPathname(trimmed);
  if (VIDEO_EXTENSION_RE.test(pathname)) return true;
  if (IMAGE_EXTENSION_RE.test(pathname)) return false;

  return CLOUDINARY_VIDEO_UPLOAD_RE.test(trimmed);
}

export function getCloudinaryPosterUrl(
  url?: string | null,
  posterOffsetSeconds?: number | null,
): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;

  const match = CLOUDINARY_VIDEO_UPLOAD_RE.exec(trimmed);
  if (!match) return null;

  const [, prefix, rawRest] = match;
  const restWithQuery = rawRest.split("#", 1)[0] ?? rawRest;
  const queryIndex = restWithQuery.indexOf("?");
  const restPath =
    queryIndex >= 0 ? restWithQuery.slice(0, queryIndex) : restWithQuery;
  const query = queryIndex >= 0 ? restWithQuery.slice(queryIndex) : "";

  const segments = restPath.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const lastIndex = segments.length - 1;
  const lastSegment = segments[lastIndex];
  if (VIDEO_EXTENSION_RE.test(lastSegment)) {
    segments[lastIndex] = lastSegment.replace(VIDEO_EXTENSION_RE, ".jpg");
  } else if (!IMAGE_EXTENSION_RE.test(lastSegment)) {
    segments[lastIndex] = `${lastSegment}.jpg`;
  }

  const posterBaseName = segments[lastIndex].replace(/\.(jpe?g|png|webp|avif|gif|svg)$/i, "");
  const explicitOffset = parseValidPosterOffset(posterOffsetSeconds);
  const posterOffset =
    explicitOffset !== null
      ? `so_${explicitOffset}`
      : (CLOUDINARY_POSTER_OFFSETS[posterBaseName] ?? "so_0");

  // Replace an existing transformation segment (no file extension, not a version token)
  // or prepend the poster transformation cleanly.
  const firstSegment = segments[0];
  const isVersionSegment = /^v\d+$/.test(firstSegment);
  const isTransformSegment =
    segments.length > 1 &&
    !isVersionSegment &&
    (firstSegment.includes("_") || firstSegment.includes(","));

  if (isTransformSegment) {
    if (/(^|,)so_[^,]+(,|$)/.test(firstSegment)) {
      if (explicitOffset !== null) {
        segments[0] = firstSegment.replace(/(^|,)so_[^,]+(?=,|$)/, `$1${posterOffset}`);
      }
    } else {
      segments[0] = `${posterOffset},${firstSegment}`;
    }
  } else {
    segments.unshift(`${posterOffset},f_auto,q_auto`);
  }

  return `${prefix}${segments.join("/")}${query}`;
}

export function getCoverPreviewImageUrl(
  url?: string | null,
  posterOffsetSeconds?: number | null,
): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  if (isVideoMediaUrl(trimmed)) {
    return getCloudinaryPosterUrl(trimmed, posterOffsetSeconds);
  }
  return trimmed;
}
