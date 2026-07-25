export type ProjectCategory = "Game" | "UI/UX" | "AI" | "Frontend";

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
};

export type Skill = {
  number: string;
  title: string;
  description: string;
  technologies: string[];
  accent: "game" | "design" | "ai" | "frontend";
};
