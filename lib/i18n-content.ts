export type ContentLocale = "en" | "id";

export const LOCALE_COOKIE_NAME = "nazar_locale";

export type ProjectTranslationFields =
  | "description"
  | "caseStudyRole"
  | "caseStudyChallenge"
  | "caseStudySolution"
  | "partnerName";

export type TimelineTranslationFields = "title" | "organization" | "description";

export type SkillTranslationFields = "title" | "description";

export type ToolGroupTranslationFields = "label";

export type SiteProfileTranslationFields =
  | "heroGreeting"
  | "heroHeadline"
  | "heroHighlight"
  | "heroDescription"
  | "aboutText"
  | "statuses";

export type TranslationFieldValue = string | string[];

export type ContentTranslations<K extends string = string> = {
  en?: Partial<Record<K, TranslationFieldValue>>;
  id?: Partial<Record<K, TranslationFieldValue>>;
};

export type ProjectTranslations = ContentTranslations<ProjectTranslationFields>;
export type TimelineTranslations = ContentTranslations<TimelineTranslationFields>;
export type SkillTranslations = ContentTranslations<SkillTranslationFields>;
export type ToolGroupTranslations = ContentTranslations<ToolGroupTranslationFields>;
export type SiteProfileTranslations = ContentTranslations<SiteProfileTranslationFields>;

export function normalizeLocale(value: unknown): ContentLocale {
  return value === "id" ? "id" : "en";
}

export function parseLocaleCookie(cookieHeader: string | null | undefined): ContentLocale | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIndex = part.indexOf("=");
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    if (key === LOCALE_COOKIE_NAME) {
      const value = decodeURIComponent(part.slice(eqIndex + 1).trim());
      return value === "id" || value === "en" ? value : null;
    }
  }
  return null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function sanitizeTranslationMap<K extends string>(
  rawMap: unknown,
  allowedKeys?: readonly K[],
  maxFieldLength = 2000,
): Partial<Record<K, TranslationFieldValue>> | undefined {
  if (!isPlainObject(rawMap)) return undefined;
  const allowedSet = allowedKeys ? new Set<string>(allowedKeys) : null;
  const out: Partial<Record<K, TranslationFieldValue>> = {};

  for (const [key, value] of Object.entries(rawMap)) {
    if (allowedSet && !allowedSet.has(key)) continue;

    if (typeof value === "string") {
      const trimmed = value.trim().slice(0, maxFieldLength);
      if (trimmed) {
        out[key as K] = trimmed;
      }
    } else if (Array.isArray(value)) {
      const cleaned = value
        .map((item) => (typeof item === "string" ? item.trim().slice(0, 120) : ""))
        .filter(Boolean)
        .slice(0, 20);
      if (cleaned.length > 0) {
        out[key as K] = cleaned;
      }
    }
  }

  return Object.keys(out).length > 0 ? out : undefined;
}

export function parseTranslationsJson<K extends string = string>(
  raw: unknown,
): ContentTranslations<K> {
  let candidate: unknown = raw;

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return {};
    try {
      candidate = JSON.parse(trimmed);
    } catch {
      return {};
    }
  }

  if (!isPlainObject(candidate)) return {};

  const result: ContentTranslations<K> = {};
  const en = sanitizeTranslationMap<K>(candidate.en);
  const id = sanitizeTranslationMap<K>(candidate.id);
  if (en) result.en = en;
  if (id) result.id = id;
  return result;
}

export function serializeTranslationsJson<K extends string = string>(
  input: unknown,
  allowedKeys?: readonly K[],
  maxFieldLength = 2000,
): string | null {
  let candidate: unknown = input;

  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return null;
    try {
      candidate = JSON.parse(trimmed);
    } catch {
      return null;
    }
  }

  if (!isPlainObject(candidate)) return null;

  const cleaned: ContentTranslations<K> = {};
  const en = sanitizeTranslationMap<K>(candidate.en, allowedKeys, maxFieldLength);
  const id = sanitizeTranslationMap<K>(candidate.id, allowedKeys, maxFieldLength);
  if (en) cleaned.en = en;
  if (id) cleaned.id = id;

  return Object.keys(cleaned).length > 0 ? JSON.stringify(cleaned) : null;
}

/**
 * Merges incoming translations into existing stored JSON without wiping locales
 * or fields omitted from a partial payload.
 * When `incoming` is `undefined`, returns `existingRaw` as serialized string or null.
 * Within a locale present in `incoming`, empty strings/arrays explicitly clear that field.
 */
export function mergeTranslationsJson<K extends string = string>(
  existingRaw: unknown,
  incoming: unknown,
  allowedKeys?: readonly K[],
  maxFieldLength = 2000,
): string | null {
  if (incoming === undefined) {
    return serializeTranslationsJson<K>(existingRaw, allowedKeys, maxFieldLength);
  }
  if (incoming === null) {
    return null;
  }

  let parsedIncoming: unknown = incoming;
  if (typeof incoming === "string") {
    const trimmed = incoming.trim();
    if (!trimmed) return null;
    try {
      parsedIncoming = JSON.parse(trimmed);
    } catch {
      return serializeTranslationsJson<K>(existingRaw, allowedKeys, maxFieldLength);
    }
  }

  if (!isPlainObject(parsedIncoming)) {
    return serializeTranslationsJson<K>(existingRaw, allowedKeys, maxFieldLength);
  }

  const base = parseTranslationsJson<K>(existingRaw);
  const allowedSet = allowedKeys ? new Set<string>(allowedKeys) : null;
  const merged: ContentTranslations<K> = {
    ...(base.en ? { en: { ...base.en } } : {}),
    ...(base.id ? { id: { ...base.id } } : {}),
  };

  for (const locale of ["en", "id"] as const) {
    if (!(locale in parsedIncoming)) continue;
    const patch = parsedIncoming[locale];
    if (patch === null) {
      delete merged[locale];
      continue;
    }
    if (!isPlainObject(patch)) continue;

    const currentLocale: Partial<Record<K, TranslationFieldValue>> = {
      ...(merged[locale] ?? {}),
    };

    for (const [key, value] of Object.entries(patch)) {
      if (allowedSet && !allowedSet.has(key)) continue;

      if (typeof value === "string") {
        const trimmed = value.trim().slice(0, maxFieldLength);
        if (trimmed) {
          currentLocale[key as K] = trimmed;
        } else {
          delete currentLocale[key as K];
        }
      } else if (Array.isArray(value)) {
        const cleaned = value
          .map((item) => (typeof item === "string" ? item.trim().slice(0, 120) : ""))
          .filter(Boolean)
          .slice(0, 20);
        if (cleaned.length > 0) {
          currentLocale[key as K] = cleaned;
        } else {
          delete currentLocale[key as K];
        }
      } else if (value === null) {
        delete currentLocale[key as K];
      }
    }

    if (Object.keys(currentLocale).length > 0) {
      merged[locale] = currentLocale;
    } else {
      delete merged[locale];
    }
  }

  return Object.keys(merged).length > 0 ? JSON.stringify(merged) : null;
}

const VALID_TARGET_CARDS = new Set(["game", "design", "ai", "frontend"]);

export type DisciplineTargetCard = "game" | "design" | "ai" | "frontend";

export function parseToolGroupTargetCard(raw: unknown): DisciplineTargetCard | undefined {
  let candidate: unknown = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    try {
      candidate = JSON.parse(trimmed);
    } catch {
      return undefined;
    }
  }
  if (!isPlainObject(candidate)) return undefined;
  const target = candidate.targetCard;
  if (typeof target === "string") {
    const normalized = target.trim().toLowerCase();
    if (VALID_TARGET_CARDS.has(normalized)) {
      return normalized as DisciplineTargetCard;
    }
  }
  return undefined;
}

export function mergeToolGroupTranslationsJson(
  existingRaw: unknown,
  incomingTranslations: unknown,
  targetCard: unknown,
  maxFieldLength = 80,
): string | null {
  const mergedStr = mergeTranslationsJson<ToolGroupTranslationFields>(
    existingRaw,
    incomingTranslations,
    ["label"],
    maxFieldLength,
  );
  const out: Record<string, unknown> = {};
  if (mergedStr) {
    try {
      Object.assign(out, JSON.parse(mergedStr) as Record<string, unknown>);
    } catch {
      // Ignore malformed merged JSON.
    }
  }

  let resolvedTarget: DisciplineTargetCard | undefined;
  if (targetCard === undefined) {
    resolvedTarget = parseToolGroupTargetCard(existingRaw);
  } else if (typeof targetCard === "string") {
    const normalized = targetCard.trim().toLowerCase();
    resolvedTarget = VALID_TARGET_CARDS.has(normalized)
      ? (normalized as DisciplineTargetCard)
      : undefined;
  } else {
    resolvedTarget = undefined;
  }

  if (resolvedTarget) {
    out.targetCard = resolvedTarget;
  }

  return Object.keys(out).length > 0 ? JSON.stringify(out) : null;
}

export function pickLocalizedText<K extends string = string>(
  baseValue: string,
  translations: ContentTranslations<K> | string | null | undefined,
  locale: ContentLocale,
  field: K,
): string {
  const parsed =
    typeof translations === "string"
      ? parseTranslationsJson<K>(translations)
      : translations;
  const localized = parsed?.[locale]?.[field];
  if (typeof localized === "string" && localized.trim()) {
    return localized.trim();
  }
  return baseValue;
}

export function pickLocalizedStringList<K extends string = string>(
  baseValue: string[],
  translations: ContentTranslations<K> | string | null | undefined,
  locale: ContentLocale,
  field: K,
): string[] {
  const parsed =
    typeof translations === "string"
      ? parseTranslationsJson<K>(translations)
      : translations;
  const localized = parsed?.[locale]?.[field];
  if (Array.isArray(localized)) {
    const cleaned = localized
      .filter((item): item is string => typeof item === "string" && Boolean(item.trim()))
      .map((item) => item.trim());
    if (cleaned.length > 0) return cleaned;
  }
  return baseValue;
}
