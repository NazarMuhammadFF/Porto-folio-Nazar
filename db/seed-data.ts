import { projects, skills, timelineItems, toolGroups } from "../data/portfolio";
import { DEFAULT_SECTION_ORDER } from "../lib/admin-validation";

export const defaultSiteProfile = {
  id: 1,
  displayName: "Nazar",
  fullName: "Nazar Muhammad Fikri Fadillah",
  heroGreeting: "Hello, I'm Nazar.",
  heroHeadline: "I turn ideas into",
  heroHighlight: "interactive digital experiences.",
  heroDescription:
    "Mahasiswa Informatika yang memadukan game development, UI/UX design, AI-assisted workflows, dan frontend development untuk membangun produk digital yang interaktif dan fungsional.",
  aboutText:
    "Saya adalah mahasiswa Informatika yang senang mengubah ide menjadi produk interaktif melalui game development, desain visual, frontend technology, dan workflow berbantuan AI. Saya terus mempelajari teknologi baru dan menerapkannya melalui proyek nyata.",
  locationLabel: "Indonesia / GMT+7",
  statuses: [
    "Informatics Student",
    "Based in Indonesia",
    "Open for Internship",
    "Open for Freelance",
    "Open for Collaboration",
  ],
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  email: "nmuhammadfikrifadillah@gmail.com",
  phone: "+62 858-7710-1785",
  whatsappUrl: "https://wa.me/6285877101785",
  githubUrl: "https://github.com/",
  linkedinUrl: "https://linkedin.com/",
  cvUrl: "/nazar-cv-placeholder.pdf",
  avatarUrl: null as string | null,
};

export const defaultProjectSeeds = projects.map((project, index) => ({
  slug: project.slug,
  title: project.title,
  category: project.category,
  description: project.description,
  year: project.year,
  technologiesJson: JSON.stringify(project.technologies),
  repositoryUrl: project.repositoryUrl === "#" ? "" : project.repositoryUrl,
  liveDemoUrl: project.liveDemoUrl === "#" ? "" : project.liveDemoUrl,
  coverImageUrl: null as string | null,
  visual: project.visual,
  caseStudyRole: "",
  caseStudyChallenge: "",
  caseStudySolution: "",
  projectContext: project.projectContext ?? ("" as const),
  partnerName: project.partnerName ?? "",
  partnerUrl: project.partnerUrl ?? "",
  galleryJson: "[]",
  featured: project.featured,
  status: "published" as const,
  sortOrder: index,
}));

export const defaultSkillSeeds = skills.map((skill, index) => ({
  number: skill.number,
  title: skill.title,
  description: skill.description,
  technologiesJson: JSON.stringify(skill.technologies),
  accent: skill.accent,
  sortOrder: index,
}));

export const defaultToolSeeds = toolGroups.map((group, index) => ({
  groupLabel: group.label,
  itemsJson: JSON.stringify(group.items),
  sortOrder: index,
}));

export const defaultTimelineSeeds = timelineItems.map((item, index) => ({
  year: item.year,
  kind: item.kind,
  title: item.title,
  organization: item.organization,
  description: item.description,
  previewImageUrl: item.previewImageUrl,
  linkUrl: item.linkUrl,
  sortOrder: index,
}));
