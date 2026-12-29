import type {
  ProjectTranslations,
  SkillTranslations,
  TimelineTranslations,
} from "../lib/i18n-content";

export type ProjectCategory = "Game" | "UI/UX" | "AI" | "Frontend";
export type ProjectContext = "" | "independent" | "internship" | "collaboration";
export type ProjectDevelopmentStage = "completed" | "in_development" | "prototype";

export type Project = {
  id: number;
  slug: string;
  title: string;
  category: ProjectCategory;
  description: string;
  year: string;
  technologies: string[];
  repositoryUrl: string;
  liveDemoUrl: string;
  coverImageUrl?: string | null;
  posterOffsetSeconds?: number | null;
  featured: boolean;
  developmentStage?: ProjectDevelopmentStage;
  visual: "terrain" | "wireframe" | "network" | "interface";
  projectContext?: ProjectContext;
  partnerName?: string;
  partnerUrl?: string;
  translations?: ProjectTranslations;
};

export type Skill = {
  number: string;
  title: string;
  description: string;
  technologies: string[];
  accent: "game" | "design" | "ai" | "frontend";
  translations?: SkillTranslations;
};

export type TimelineItemKind =
  | "experience"
  | "achievement"
  | "certification"
  | "education";

export type HomeSectionId =
  | "skills"
  | "featured"
  | "projects"
  | "process"
  | "about"
  | "contact";

export type TimelineItem = {
  id: number;
  year: string;
  kind: TimelineItemKind;
  title: string;
  organization: string;
  description: string;
  previewImageUrl: string | null;
  linkUrl: string;
  sortOrder: number;
  translations?: TimelineTranslations;
};
