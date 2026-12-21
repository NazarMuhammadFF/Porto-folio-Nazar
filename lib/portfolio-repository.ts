import { asc, eq } from "drizzle-orm";
import { getOptionalDb } from "../db";
import * as schema from "../db/schema";
import { defaultProjectSeeds, defaultSiteProfile, defaultSkillSeeds, defaultTimelineSeeds, defaultToolSeeds } from "../db/seed-data";
import type { HomeSectionId, Project, ProjectCategory, ProjectContext, Skill, TimelineItem } from "../types/portfolio";
import { sanitizeProjectContext, sanitizeSectionOrder, sanitizeTimelineKind } from "./admin-validation";

export type PortfolioProject = Project & {
  coverImageUrl: string | null;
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
  email: string;
  phone: string;
  whatsappUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  avatarUrl: string | null;
};

export type ToolGroup = {
  label: string;
  items: string[];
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

export function mapProjectRow(row: schema.ProjectRow): PortfolioProject {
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
    visual,
    caseStudyRole: row.caseStudyRole,
    caseStudyChallenge: row.caseStudyChallenge,
    caseStudySolution: row.caseStudySolution,
    projectContext: sanitizeProjectContext(row.projectContext),
    partnerName: row.partnerName ?? "",
    partnerUrl: row.partnerUrl ?? "",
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
    visual: project.visual as Project["visual"],
    caseStudyRole: project.caseStudyRole,
    caseStudyChallenge: project.caseStudyChallenge,
    caseStudySolution: project.caseStudySolution,
    projectContext: sanitizeProjectContext(project.projectContext),
    partnerName: project.partnerName,
    partnerUrl: project.partnerUrl,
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
  }));
}

function getFallbackToolGroups(): ToolGroup[] {
  return defaultToolSeeds.map((group) => ({
    label: group.groupLabel,
    items: parseStringArray(group.itemsJson),
  }));
}

export async function getPortfolioData(options?: { includeDrafts?: boolean }) {
  const includeDrafts = options?.includeDrafts ?? false;
  const db = getOptionalDb();

  if (!db) {
    return {
      source: "fallback" as const,
      profile: {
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
        email: defaultSiteProfile.email,
        phone: defaultSiteProfile.phone,
        whatsappUrl: defaultSiteProfile.whatsappUrl,
        githubUrl: defaultSiteProfile.githubUrl,
        linkedinUrl: defaultSiteProfile.linkedinUrl,
        cvUrl: defaultSiteProfile.cvUrl,
        avatarUrl: defaultSiteProfile.avatarUrl,
      } satisfies SiteProfileData,
      projects: getFallbackProjects(),
      skills: getFallbackSkills(),
      toolGroups: getFallbackToolGroups(),
      timelineItems: getFallbackTimelineItems(),
    };
  }

  try {
    const [profileRows, projectRows, skillRows, toolRows] = await Promise.all([
      db.select().from(schema.siteProfile).where(eq(schema.siteProfile.id, 1)).limit(1),
      includeDrafts
        ? db.select().from(schema.projects).orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id))
        : db
            .select()
            .from(schema.projects)
            .where(eq(schema.projects.status, "published"))
            .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id)),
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
          email: profileRow.email,
          phone: profileRow.phone,
          whatsappUrl: profileRow.whatsappUrl,
          githubUrl: profileRow.githubUrl,
          linkedinUrl: profileRow.linkedinUrl,
          cvUrl: profileRow.cvUrl,
          avatarUrl: profileRow.avatarUrl ?? null,
        }
      : {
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
          email: defaultSiteProfile.email,
          phone: defaultSiteProfile.phone,
          whatsappUrl: defaultSiteProfile.whatsappUrl,
          githubUrl: defaultSiteProfile.githubUrl,
          linkedinUrl: defaultSiteProfile.linkedinUrl,
          cvUrl: defaultSiteProfile.cvUrl,
          avatarUrl: defaultSiteProfile.avatarUrl,
        };

    return {
      source: "d1" as const,
      profile,
      projects: projectRows.length > 0 ? projectRows.map(mapProjectRow) : getFallbackProjects(),
      skills:
        skillRows.length > 0
          ? skillRows.map((row) => ({
              number: row.number,
              title: row.title,
              description: row.description,
              technologies: parseStringArray(row.technologiesJson),
              accent: row.accent as Skill["accent"],
            }))
          : getFallbackSkills(),
      toolGroups:
        toolRows.length > 0
          ? toolRows.map((row) => ({
              label: row.groupLabel,
              items: parseStringArray(row.itemsJson),
            }))
          : getFallbackToolGroups(),
      timelineItems: await db
        .select()
        .from(schema.timelineItems)
        .orderBy(asc(schema.timelineItems.sortOrder), asc(schema.timelineItems.id))
        .then((rows) => (rows.length > 0 ? rows.map(mapTimelineRow) : getFallbackTimelineItems()))
        .catch(() => getFallbackTimelineItems()),
    };
  } catch {
    return {
      source: "fallback" as const,
      profile: {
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
        email: defaultSiteProfile.email,
        phone: defaultSiteProfile.phone,
        whatsappUrl: defaultSiteProfile.whatsappUrl,
        githubUrl: defaultSiteProfile.githubUrl,
        linkedinUrl: defaultSiteProfile.linkedinUrl,
        cvUrl: defaultSiteProfile.cvUrl,
        avatarUrl: defaultSiteProfile.avatarUrl,
      } satisfies SiteProfileData,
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
