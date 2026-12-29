import { asc, eq } from "drizzle-orm";
import { getOptionalDb } from "../db";
import * as schema from "../db/schema";
import {
  defaultProjectSeeds,
  defaultSiteProfile,
  defaultSkillSeeds,
  defaultTimelineSeeds,
  defaultToolSeeds,
} from "../db/seed-data";
import type {
  HomeSectionId,
  Project,
  ProjectCategory,
  ProjectContext,
  ProjectDevelopmentStage,
  Skill,
  TimelineItem,
} from "../types/portfolio";
import {
  sanitizeDevelopmentStage,
  sanitizePosterOffsetSeconds,
  sanitizeProjectContext,
  sanitizeSectionOrder,
  sanitizeTimelineKind,
} from "./admin-validation";
import {
  parseToolGroupTargetCard,
  parseTranslationsJson,
  type ProjectTranslationFields,
  type SiteProfileTranslationFields,
  type SiteProfileTranslations,
  type SkillTranslationFields,
  type TimelineTranslationFields,
  type ToolGroupTranslationFields,
  type ToolGroupTranslations,
} from "./i18n-content";

export type PortfolioProject = Project & {
  coverImageUrl: string | null;
  posterOffsetSeconds: number | null;
  developmentStage: ProjectDevelopmentStage;
  caseStudyRole: string;
  caseStudyChallenge: string;
  caseStudySolution: string;
  projectContext: ProjectContext;
  partnerName: string;
  partnerUrl: string;
  gallery: string[];
  status: "draft" | "published";
  sortOrder: number;
};

export type SiteProfileData = {
  displayName: string;
  fullName: string;
  heroGreeting: string;
  heroHeadline: string;
  heroHighlight: string;
  heroDescription: string;
  aboutText: string;
  locationLabel: string;
  statuses: string[];
  sectionOrder: HomeSectionId[];
  translations?: SiteProfileTranslations;
  email: string;
  phone: string;
  whatsappUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  avatarUrl: string | null;
};

export type ToolGroup = {
  id?: number;
  label: string;
  items: string[];
  targetCard?: Skill["accent"] | "";
  translations?: ToolGroupTranslations;
};

function parseStringArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export type ProjectRowLike = Omit<
  schema.ProjectRow,
  "posterOffsetSeconds" | "developmentStage"
> & {
  posterOffsetSeconds?: number | null;
  developmentStage?: string | null;
};

export function mapProjectRow(row: ProjectRowLike): PortfolioProject {
  const category = (["Game", "UI/UX", "AI", "Frontend"].includes(row.category)
    ? row.category
    : "Frontend") as ProjectCategory;
  const visual = (["terrain", "wireframe", "network", "interface"].includes(row.visual)
    ? row.visual
    : "interface") as Project["visual"];
  const status = row.status === "draft" ? "draft" : "published";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category,
    description: row.description,
    year: row.year,
    technologies: parseStringArray(row.technologiesJson),
    repositoryUrl: row.repositoryUrl || "#",
    liveDemoUrl: row.liveDemoUrl || "#",
    coverImageUrl: row.coverImageUrl ?? null,
    posterOffsetSeconds: sanitizePosterOffsetSeconds(row.posterOffsetSeconds),
    visual,
    developmentStage: sanitizeDevelopmentStage(row.developmentStage),
    caseStudyRole: row.caseStudyRole,
    caseStudyChallenge: row.caseStudyChallenge,
    caseStudySolution: row.caseStudySolution,
    projectContext: sanitizeProjectContext(row.projectContext),
    partnerName: row.partnerName ?? "",
    partnerUrl: row.partnerUrl ?? "",
    translations: parseTranslationsJson<ProjectTranslationFields>(row.translationsJson),
    gallery: parseStringArray(row.galleryJson),
    featured: row.featured,
    status,
    sortOrder: row.sortOrder,
  };
}

function getFallbackProjects(): PortfolioProject[] {
  return defaultProjectSeeds.map((project, index) => ({
    id: index + 1,
    slug: project.slug,
    title: project.title,
    category: project.category as ProjectCategory,
    description: project.description,
    year: project.year,
    technologies: parseStringArray(project.technologiesJson),
    repositoryUrl: project.repositoryUrl || "#",
    liveDemoUrl: project.liveDemoUrl || "#",
    coverImageUrl: project.coverImageUrl,
    posterOffsetSeconds: sanitizePosterOffsetSeconds(project.posterOffsetSeconds),
    visual: project.visual as Project["visual"],
    developmentStage: sanitizeDevelopmentStage(project.developmentStage),
    caseStudyRole: project.caseStudyRole,
    caseStudyChallenge: project.caseStudyChallenge,
    caseStudySolution: project.caseStudySolution,
    projectContext: sanitizeProjectContext(project.projectContext),
    partnerName: project.partnerName,
    partnerUrl: project.partnerUrl,
    translations: parseTranslationsJson<ProjectTranslationFields>(project.translationsJson),
    gallery: [],
    featured: project.featured,
    status: project.status,
    sortOrder: project.sortOrder,
  }));
}

function getFallbackSkills(): Skill[] {
  return defaultSkillSeeds.map((skill) => ({
    number: skill.number,
    title: skill.title,
    description: skill.description,
    technologies: parseStringArray(skill.technologiesJson),
    accent: skill.accent as Skill["accent"],
    translations: parseTranslationsJson<SkillTranslationFields>(skill.translationsJson),
  }));
}

export function mapTimelineRow(row: schema.TimelineItemRow): TimelineItem {
  return {
    id: row.id,
    year: row.year,
    kind: sanitizeTimelineKind(row.kind),
    title: row.title,
    organization: row.organization ?? "",
    description: row.description ?? "",
    previewImageUrl: row.previewImageUrl ?? null,
    linkUrl: row.linkUrl ?? "",
    sortOrder: row.sortOrder,
    translations: parseTranslationsJson<TimelineTranslationFields>(row.translationsJson),
  };
}

function getFallbackTimelineItems(): TimelineItem[] {
  return defaultTimelineSeeds.map((item, index) => ({
    id: index + 1,
    year: item.year,
    kind: sanitizeTimelineKind(item.kind),
    title: item.title,
    organization: item.organization,
    description: item.description,
    previewImageUrl: item.previewImageUrl,
    linkUrl: item.linkUrl,
    sortOrder: item.sortOrder,
    translations: parseTranslationsJson<TimelineTranslationFields>(item.translationsJson),
  }));
}

function getFallbackToolGroups(): ToolGroup[] {
  return defaultToolSeeds.map((group) => ({
    label: group.groupLabel,
    items: parseStringArray(group.itemsJson),
    targetCard: parseToolGroupTargetCard(group.translationsJson) ?? ("" as const),
    translations: parseTranslationsJson<ToolGroupTranslationFields>(group.translationsJson),
  }));
}

function getFallbackProfile(): SiteProfileData {
  return {
    displayName: defaultSiteProfile.displayName,
    fullName: defaultSiteProfile.fullName,
    heroGreeting: defaultSiteProfile.heroGreeting,
    heroHeadline: defaultSiteProfile.heroHeadline,
    heroHighlight: defaultSiteProfile.heroHighlight,
    heroDescription: defaultSiteProfile.heroDescription,
    aboutText: defaultSiteProfile.aboutText,
    locationLabel: defaultSiteProfile.locationLabel,
    statuses: [...defaultSiteProfile.statuses],
    sectionOrder: [...defaultSiteProfile.sectionOrder],
    translations: parseTranslationsJson<SiteProfileTranslationFields>(
      defaultSiteProfile.translationsJson,
    ),
    email: defaultSiteProfile.email,
    phone: defaultSiteProfile.phone,
    whatsappUrl: defaultSiteProfile.whatsappUrl,
    githubUrl: defaultSiteProfile.githubUrl,
    linkedinUrl: defaultSiteProfile.linkedinUrl,
    cvUrl: defaultSiteProfile.cvUrl,
    avatarUrl: defaultSiteProfile.avatarUrl,
  };
}

function isMissingColumnError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current instanceof Error; depth += 1) {
    if (current.message.toLowerCase().includes("no such column")) return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

async function queryProjectRowsSafe(
  db: NonNullable<ReturnType<typeof getOptionalDb>>,
  includeDrafts: boolean,
): Promise<ProjectRowLike[]> {
  try {
    return includeDrafts
      ? await db
          .select()
          .from(schema.projects)
          .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id))
      : await db
          .select()
          .from(schema.projects)
          .where(eq(schema.projects.status, "published"))
          .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id));
  } catch (error) {
    if (!isMissingColumnError(error)) throw error;
    const legacySelection = {
      id: schema.projects.id,
      slug: schema.projects.slug,
      title: schema.projects.title,
      category: schema.projects.category,
      description: schema.projects.description,
      year: schema.projects.year,
      technologiesJson: schema.projects.technologiesJson,
      repositoryUrl: schema.projects.repositoryUrl,
      liveDemoUrl: schema.projects.liveDemoUrl,
      coverImageUrl: schema.projects.coverImageUrl,
      visual: schema.projects.visual,
      caseStudyRole: schema.projects.caseStudyRole,
      caseStudyChallenge: schema.projects.caseStudyChallenge,
      caseStudySolution: schema.projects.caseStudySolution,
      projectContext: schema.projects.projectContext,
      partnerName: schema.projects.partnerName,
      partnerUrl: schema.projects.partnerUrl,
      translationsJson: schema.projects.translationsJson,
      galleryJson: schema.projects.galleryJson,
      featured: schema.projects.featured,
      status: schema.projects.status,
      sortOrder: schema.projects.sortOrder,
      createdAt: schema.projects.createdAt,
      updatedAt: schema.projects.updatedAt,
    };
    return includeDrafts
      ? await db
          .select(legacySelection)
          .from(schema.projects)
          .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id))
      : await db
          .select(legacySelection)
          .from(schema.projects)
          .where(eq(schema.projects.status, "published"))
          .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id));
  }
}

export async function getPortfolioData(options?: { includeDrafts?: boolean }) {
  const includeDrafts = options?.includeDrafts ?? false;
  const db = getOptionalDb();

  if (!db) {
    return {
      source: "fallback" as const,
      profile: getFallbackProfile(),
      projects: getFallbackProjects(),
      skills: getFallbackSkills(),
      toolGroups: getFallbackToolGroups(),
      timelineItems: getFallbackTimelineItems(),
    };
  }

  try {
    const [profileRows, projectRows, skillRows, toolRows] = await Promise.all([
      db.select().from(schema.siteProfile).where(eq(schema.siteProfile.id, 1)).limit(1),
      queryProjectRowsSafe(db, includeDrafts),
      db.select().from(schema.skills).orderBy(asc(schema.skills.sortOrder), asc(schema.skills.id)),
      db.select().from(schema.tools).orderBy(asc(schema.tools.sortOrder), asc(schema.tools.id)),
    ]);

    const profileRow = profileRows[0];
    const profile: SiteProfileData = profileRow
      ? {
          displayName: profileRow.displayName,
          fullName: profileRow.fullName,
          heroGreeting: profileRow.heroGreeting,
          heroHeadline: profileRow.heroHeadline,
          heroHighlight: profileRow.heroHighlight,
          heroDescription: profileRow.heroDescription,
          aboutText: profileRow.aboutText,
          locationLabel: profileRow.locationLabel,
          statuses: parseStringArray(profileRow.statusesJson),
          sectionOrder: sanitizeSectionOrder(profileRow.sectionOrderJson),
          translations: parseTranslationsJson<SiteProfileTranslationFields>(
            profileRow.translationsJson,
          ),
          email: profileRow.email,
          phone: profileRow.phone,
          whatsappUrl: profileRow.whatsappUrl,
          githubUrl: profileRow.githubUrl,
          linkedinUrl: profileRow.linkedinUrl,
          cvUrl: profileRow.cvUrl,
          avatarUrl: profileRow.avatarUrl ?? null,
        }
      : getFallbackProfile();

    return {
      source: "d1" as const,
      profile,
      // Only fall back when D1 is unavailable or a query throws; an empty array means zero published rows.
      projects: projectRows.map(mapProjectRow),
      skills:
        skillRows.length > 0
          ? skillRows.map((row) => ({
              number: row.number,
              title: row.title,
              description: row.description,
              technologies: parseStringArray(row.technologiesJson),
              accent: row.accent as Skill["accent"],
              translations: parseTranslationsJson<SkillTranslationFields>(row.translationsJson),
            }))
          : getFallbackSkills(),
      toolGroups:
        toolRows.length > 0
          ? toolRows.map((row) => ({
              id: row.id,
              label: row.groupLabel,
              items: parseStringArray(row.itemsJson),
              targetCard: parseToolGroupTargetCard(row.translationsJson) ?? ("" as const),
              translations: parseTranslationsJson<ToolGroupTranslationFields>(row.translationsJson),
            }))
          : getFallbackToolGroups(),
      timelineItems: await db
        .select()
        .from(schema.timelineItems)
        .orderBy(asc(schema.timelineItems.sortOrder), asc(schema.timelineItems.id))
        .then((rows) => rows.map(mapTimelineRow))
        .catch(() => getFallbackTimelineItems()),
    };
  } catch {
    return {
      source: "fallback" as const,
      profile: getFallbackProfile(),
      projects: getFallbackProjects(),
      skills: getFallbackSkills(),
      toolGroups: getFallbackToolGroups(),
      timelineItems: getFallbackTimelineItems(),
    };
  }
}

export async function getProjectBySlug(
  slug: string,
  options?: { includeDrafts?: boolean },
) {
  const data = await getPortfolioData(options);
  const project = data.projects.find((item) => item.slug === slug) ?? null;
  const related = data.projects.filter((item) => item.slug !== slug).slice(0, 3);
  return { source: data.source, project, related, profile: data.profile };
}
