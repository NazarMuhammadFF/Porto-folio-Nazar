import type { Skill } from "../types/portfolio";
import type { Locale } from "../lib/i18n";
import type { ToolGroup } from "../lib/portfolio-repository";

export type DisciplineCardKey = Skill["accent"];
export type TarotSuit = "star" | "diamond" | "eye" | "prism";

export type DisciplineCardConfig = {
  /** Matches `Skill["accent"]` and selects the Tarot emblem artwork. */
  key: DisciplineCardKey;
  /** Default card index (`01`..`04`). */
  number: string;
  /** Subtle Roman arcana numeral metadata. */
  roman: string;
  /** Exact titles matched case-insensitively when pairing DB records. */
  matchTitles: string[];
  /** Localized Tarot archetype label rendered in the plaque banner. */
  archetype: Record<Locale, string>;
  /** Concise 1–2 line italicized flavor tagline inside the lower glass box. */
  tagline: Record<Locale, string>;
  /** Playing-card suit identifier rendered in the top-left diamond emblem and back medallion. */
  suit: TarotSuit;
  /** Official Porto palette accent token for Dark Mode. */
  accentDark: string;
  /** High-contrast accent shade tuned for Light Mode surfaces. */
  accentLight: string;
  /** Accessible ink color rendered on top of `accentDark` fills (ribbon & banner). */
  ribbonInkDark: string;
  /** Accessible ink color rendered on top of `accentLight` fills (ribbon & banner). */
  ribbonInkLight: string;
  /**
   * 1-line Cloudinary swap slot.
   * When `null`, the card falls back to `<TarotFrameEmblem />`.
   * Full-bleed 3:4 artwork with quiet top-left corner and dark lower 28%.
   */
  artworkUrl: string | null;
};

export const DISCIPLINE_DECK: DisciplineCardConfig[] = [
  {
    key: "game",
    number: "01",
    roman: "I",
    matchTitles: ["game development", "game dev"],
    archetype: {
      en: "The Witch",
      id: "Sang Penyihir",
    },
    tagline: {
      en: "Conjuring playful worlds and feel from code.",
      id: "Meramu dunia dan sensasi main dari kode.",
    },
    suit: "star",
    accentDark: "#ff6846",
    accentLight: "#c94022",
    ribbonInkDark: "#080a0d",
    ribbonInkLight: "#ffffff",
    artworkUrl:
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/porto-tarot-v2-game.jpg",
  },
  {
    key: "design",
    number: "02",
    roman: "II",
    matchTitles: ["ui/ux design", "ui ux design", "product design"],
    archetype: {
      en: "The Alchemist",
      id: "Sang Alkemis",
    },
    tagline: {
      en: "Refining ideas into clear, intuitive interfaces.",
      id: "Menyuling ide menjadi antarmuka yang jernih.",
    },
    suit: "diamond",
    accentDark: "#f1c84b",
    accentLight: "#855c04",
    ribbonInkDark: "#080a0d",
    ribbonInkLight: "#ffffff",
    artworkUrl:
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/porto-tarot-v2-uiux.jpg",
  },
  {
    key: "ai",
    number: "03",
    roman: "III",
    matchTitles: ["ai development", "ai engineering", "ai workflows"],
    archetype: {
      en: "The Oracle",
      id: "Sang Peramal",
    },
    tagline: {
      en: "Weaving smart models into practical workflows.",
      id: "Merangkai model cerdas ke alur kerja nyata.",
    },
    suit: "eye",
    accentDark: "#a77bff",
    accentLight: "#6638cc",
    ribbonInkDark: "#080a0d",
    ribbonInkLight: "#ffffff",
    artworkUrl:
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/porto-tarot-v2-ai.jpg",
  },
  {
    key: "frontend",
    number: "04",
    roman: "IV",
    matchTitles: ["frontend development", "frontend engineering", "web development"],
    archetype: {
      en: "The Weaver",
      id: "Sang Penenun",
    },
    tagline: {
      en: "Spinning responsive layouts into fluid web apps.",
      id: "Menenun tata letak responsif jadi web mulus.",
    },
    suit: "prism",
    accentDark: "#47d7e8",
    accentLight: "#0c8191",
    ribbonInkDark: "#080a0d",
    ribbonInkLight: "#ffffff",
    artworkUrl:
      "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/porto-tarot-v2-frontend.jpg",
  },
];

export function getDisciplineCardConfig(skill: Skill, index: number): DisciplineCardConfig {
  const normalizedNumber = skill.number?.trim();
  const byNumber = normalizedNumber
    ? DISCIPLINE_DECK.find((card) => card.number === normalizedNumber)
    : undefined;
  if (byNumber) return byNumber;

  const normalizedTitle = skill.title?.trim().toLowerCase();
  const byTitle = normalizedTitle
    ? DISCIPLINE_DECK.find((card) => card.matchTitles.includes(normalizedTitle))
    : undefined;
  if (byTitle) return byTitle;

  const byAccent = DISCIPLINE_DECK.find((card) => card.key === skill.accent);
  if (byAccent) return byAccent;

  return DISCIPLINE_DECK[index % DISCIPLINE_DECK.length];
}

const TOOL_ITEM_CARD_OVERRIDES: Record<string, DisciplineCardKey> = {
  firebase: "game",
  supabase: "frontend",
  github: "frontend",
  vercel: "frontend",
};

const VALID_CARD_KEYS = new Set<DisciplineCardKey>(["game", "design", "ai", "frontend"]);

export function isDisciplineCardKey(value: unknown): value is DisciplineCardKey {
  return typeof value === "string" && VALID_CARD_KEYS.has(value as DisciplineCardKey);
}

export function resolveCardKeyForGroup(
  groupLabel: string,
  targetCard?: string | null,
): DisciplineCardKey {
  const normalizedTarget = targetCard?.trim().toLowerCase();
  if (isDisciplineCardKey(normalizedTarget)) return normalizedTarget;

  const label = groupLabel.trim().toLowerCase();
  if (/\bgame\b/.test(label)) return "game";
  if (/\b(design|ui|ux|figma)\b/.test(label)) return "design";
  if (/\b(ai|llm|ml|model|oracle|prompt)\b/.test(label)) return "ai";
  // Frontend, Platform, Web, Cloud, and any future unrecognized group safely fall back to Frontend.
  return "frontend";
}

/**
 * Distributes `toolGroups` (from D1 or `data/portfolio.ts`) across the 4 discipline cards.
 * - Explicit `group.targetCard` takes precedence over label regex & item overrides.
 * - When `targetCard` is unset (`Auto`), Platform mapping applies: Firebase -> Game; Supabase, GitHub, Vercel -> Frontend.
 * - Deduplicates case-insensitively across cards so every tool appears exactly once.
 * - Unrecognized groups or future items safely fall back to Frontend.
 */
export function distributeToolGroupsToCards(
  toolGroups: ToolGroup[],
): Record<DisciplineCardKey, string[]> {
  const buckets: Record<DisciplineCardKey, string[]> = {
    game: [],
    design: [],
    ai: [],
    frontend: [],
  };
  const seen = new Set<string>();

  for (const group of toolGroups) {
    const normalizedTarget = group.targetCard?.trim().toLowerCase();
    const explicitTarget = isDisciplineCardKey(normalizedTarget) ? normalizedTarget : null;
    const groupKey = explicitTarget ?? resolveCardKeyForGroup(group.label);
    for (const rawItem of group.items) {
      const item = rawItem.trim();
      if (!item) continue;
      const normalized = item.toLowerCase();
      if (seen.has(normalized)) continue;
      seen.add(normalized);

      const overrideKey = explicitTarget ? undefined : TOOL_ITEM_CARD_OVERRIDES[normalized];
      const targetKey = overrideKey ?? groupKey;
      buckets[targetKey].push(item);
    }
  }

  return buckets;
}
