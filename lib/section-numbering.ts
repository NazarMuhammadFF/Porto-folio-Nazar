import type { HomeSectionId } from "../types/portfolio";

export function formatSectionNumber(position: number): string {
  const safePosition = Number.isFinite(position)
    ? Math.max(1, Math.floor(position))
    : 1;
  return String(safePosition).padStart(2, "0");
}

export function formatSectionEyebrow(
  sectionNumber: string | undefined,
  label: string,
): string {
  const cleanNumber = sectionNumber?.trim() ?? "";
  const cleanLabel = label.trim();
  if (!cleanNumber) return cleanLabel;
  if (!cleanLabel) return cleanNumber;
  return `${cleanNumber} / ${cleanLabel}`;
}

export function buildSectionNumbers(
  sectionOrder: readonly HomeSectionId[],
  options?: { hidden?: readonly HomeSectionId[] },
): Partial<Record<HomeSectionId, string>> {
  const hiddenSet = new Set<HomeSectionId>(options?.hidden ?? []);
  const seen = new Set<HomeSectionId>();
  const numbers: Partial<Record<HomeSectionId, string>> = {};
  let position = 0;

  for (const id of sectionOrder) {
    if (seen.has(id)) continue;
    seen.add(id);
    if (hiddenSet.has(id)) continue;
    position += 1;
    numbers[id] = formatSectionNumber(position);
  }

  return numbers;
}
