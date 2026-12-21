export type ProjectCategory = "Game" | "UI/UX" | "AI" | "Frontend";
export type ProjectContext = "" | "independent" | "internship" | "collaboration";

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
  featured: boolean;
  visual: "terrain" | "wireframe" | "network" | "interface";
  projectContext?: ProjectContext;
  partnerName?: string;
  partnerUrl?: string;
};

export type Skill = {
  number: string;
  title: string;
  description: string;
  technologies: string[];
  accent: "game" | "design" | "ai" | "frontend";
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
  | "tools"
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
};
