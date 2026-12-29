import { projects, skills, timelineItems, toolGroups } from "../data/portfolio";
import { DEFAULT_SECTION_ORDER } from "../lib/admin-validation";
import type { SiteProfileTranslations } from "../lib/i18n-content";

const defaultSiteProfileTranslations: SiteProfileTranslations = {
  en: {
    heroGreeting: "Hello, I'm Nazar.",
    heroHeadline: "I turn ideas into",
    heroHighlight: "interactive digital experiences.",
    heroDescription:
      "Final-year Informatics student at Unjani (Semester 7) and SMKN 1 Cimahi '23 graduate blending UI/UX design, frontend engineering, game development, and AI-assisted workflows to ship real digital products.",
    aboutText:
      "I graduated from SMKN 1 Cimahi (2023), where I completed a 4-month UI/UX Designer internship at PT. Infinys redesigning the entire company website. I am currently pursuing a B.Sc. in Informatics (semester 7) at Universitas Jenderal Achmad Yani (Unjani) and completed a 2-month internship at PT. Ranata Air Network building an internal operations and employee management system, alongside coursework, personal, and freelance projects.",
    statuses: [
      "Informatics Student · Unjani",
      "SMKN 1 Cimahi '23",
      "Based in Indonesia",
      "Open for Freelance",
      "Open for Collaboration",
    ],
  },
  id: {
    heroGreeting: "Halo, saya Nazar.",
    heroHeadline: "Saya mengubah ide menjadi",
    heroHighlight: "pengalaman digital interaktif.",
    heroDescription:
      "Mahasiswa S1 Informatika Unjani (Semester 7) & lulusan SMKN 1 Cimahi 2023 yang memadukan UI/UX design, frontend development, game development, dan workflow berbantuan AI untuk membangun produk digital nyata.",
    aboutText:
      "Saya lulusan SMKN 1 Cimahi (2023) yang pernah menjalani PKL 4 bulan di PT. Infinys sebagai UI/UX Designer untuk mendesain ulang keseluruhan website perusahaan. Saat ini saya menempuh S1 Informatika semester 7 di Universitas Jenderal Achmad Yani (Unjani) dan telah menyelesaikan KP 2 bulan di PT. Ranata Air Network untuk membangun sistem operasional & manajemen karyawan, di samping berbagai proyek mata kuliah, pribadi, dan freelance.",
    statuses: [
      "Mahasiswa Informatika · Unjani",
      "SMKN 1 Cimahi '23",
      "Berbasis di Indonesia",
      "Terbuka untuk Freelance",
      "Terbuka untuk Kolaborasi",
    ],
  },
};

export const defaultSiteProfile = {
  id: 1,
  displayName: "Nazar",
  fullName: "Nazar Muhammad Fikri Fadillah",
  heroGreeting: "Hello, I'm Nazar.",
  heroHeadline: "I turn ideas into",
  heroHighlight: "interactive digital experiences.",
  heroDescription:
    "Mahasiswa S1 Informatika Unjani (Semester 7) & lulusan SMKN 1 Cimahi 2023 yang memadukan UI/UX design, frontend development, game development, dan workflow berbantuan AI untuk membangun produk digital nyata.",
  aboutText:
    "Saya lulusan SMKN 1 Cimahi (2023) yang pernah menjalani PKL 4 bulan di PT. Infinys sebagai UI/UX Designer untuk mendesain ulang keseluruhan website perusahaan. Saat ini saya menempuh S1 Informatika semester 7 di Universitas Jenderal Achmad Yani (Unjani) dan telah menyelesaikan KP 2 bulan di PT. Ranata Air Network untuk membangun sistem operasional & manajemen karyawan, di samping berbagai proyek mata kuliah, pribadi, dan freelance.",
  locationLabel: "Indonesia / GMT+7",
  statuses: [
    "Informatics Student · Unjani",
    "SMKN 1 Cimahi '23",
    "Based in Indonesia",
    "Open for Freelance",
    "Open for Collaboration",
  ],
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  translations: defaultSiteProfileTranslations,
  translationsJson: JSON.stringify(defaultSiteProfileTranslations),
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
  coverImageUrl: (project.coverImageUrl ?? null) as string | null,
  posterOffsetSeconds: (project.posterOffsetSeconds ?? null) as number | null,
  visual: project.visual,
  developmentStage: project.developmentStage ?? "completed",
  caseStudyRole:
    typeof project.translations?.id?.caseStudyRole === "string"
      ? project.translations.id.caseStudyRole
      : "",
  caseStudyChallenge:
    typeof project.translations?.id?.caseStudyChallenge === "string"
      ? project.translations.id.caseStudyChallenge
      : "",
  caseStudySolution:
    typeof project.translations?.id?.caseStudySolution === "string"
      ? project.translations.id.caseStudySolution
      : "",
  projectContext: project.projectContext ?? ("" as const),
  partnerName: project.partnerName ?? "",
  partnerUrl: project.partnerUrl ?? "",
  translationsJson: project.translations ? JSON.stringify(project.translations) : null,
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
  translationsJson: skill.translations ? JSON.stringify(skill.translations) : null,
  sortOrder: index,
}));

export const defaultToolSeeds = toolGroups.map((group, index) => ({
  groupLabel: group.label,
  itemsJson: JSON.stringify(group.items),
  translationsJson: group.translations ? JSON.stringify(group.translations) : null,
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
  translationsJson: item.translations ? JSON.stringify(item.translations) : null,
  sortOrder: index,
}));
