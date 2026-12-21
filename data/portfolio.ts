import type { Project, Skill, TimelineItem } from "../types/portfolio";

export const skills: Skill[] = [
  {
    number: "01",
    title: "Game Development",
    description: "Designing gameplay mechanics, systems, interfaces, and player-focused experiences.",
    technologies: ["Unity", "Godot", "C#", "GDScript"],
    accent: "game",
  },
  {
    number: "02",
    title: "UI/UX Design",
    description: "Creating user flows, wireframes, prototypes, and consistent interface systems.",
    technologies: ["Figma", "Framer", "Canva", "Jira"],
    accent: "design",
  },
  {
    number: "03",
    title: "AI Development",
    description: "Using modern AI tools and integrations to accelerate application development and creative workflows.",
    technologies: ["ChatGPT", "Claude", "Gemini", "AI API", "Prompt Engineering"],
    accent: "ai",
  },
  {
    number: "04",
    title: "Frontend Development",
    description: "Building responsive and interactive interfaces using modern web technologies.",
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    accent: "frontend",
  },
];

export const projects: Project[] = [
  {
    id: 1,
    slug: "ranata-hr",
    title: "Ranata HR",
    category: "Frontend",
    description:
      "Sistem operasional internal PT. Ranata Air Network yang mencakup absensi hingga manajemen data seluruh karyawan, dibangun bersama tim saat Kerja Praktik.",
    year: "2026",
    technologies: ["Next.js", "TypeScript", "Operational System", "UI/UX"],
    repositoryUrl: "#",
    liveDemoUrl: "https://ranata-hr-demo.vercel.app/login",
    featured: true,
    visual: "interface",
    projectContext: "internship",
    partnerName: "PT. Ranata Air Network",
    partnerUrl: "",
  },
  {
    id: 2,
    slug: "semestakos",
    title: "SemestaKos",
    category: "AI",
    description:
      "Platform SaaS dan bot manajemen kos untuk membantu pengelolaan hunian, kamar, dan alur administrasi secara otomatis.",
    year: "2026",
    technologies: ["SaaS", "Bot Automation", "Web App", "AI Workflow"],
    repositoryUrl: "#",
    liveDemoUrl: "https://kosan.swj.my.id/",
    featured: false,
    visual: "network",
    projectContext: "independent",
  },
  {
    id: 3,
    slug: "menuflip",
    title: "MenuFlip",
    category: "Frontend",
    description:
      "Platform SaaS buku menu digital interaktif berbasis PDF flipbook untuk restoran dan kafe (proyek pribadi yang masih aktif dikembangkan).",
    year: "2026",
    technologies: ["Next.js", "React", "SaaS", "PDF Flipbook"],
    repositoryUrl: "#",
    liveDemoUrl: "https://manageresto-seven.vercel.app/",
    featured: false,
    visual: "interface",
    projectContext: "independent",
  },
  {
    id: 4,
    slug: "grahita-the-burden-of-empathy",
    title: "Grahita: The Burden of Empathy",
    category: "Game",
    description:
      "Website profil game dan storybook interaktif bernuansa surealis dari bentuk geometris dan organik — dibuat sebagai tugas besar mata kuliah.",
    year: "2025",
    technologies: ["Web Design", "Interactive Storybook", "Game Profile", "Frontend"],
    repositoryUrl: "#",
    liveDemoUrl: "https://grahita-v1.vercel.app/",
    featured: false,
    visual: "terrain",
    projectContext: "collaboration",
    partnerName: "Tugas Besar Unjani",
    partnerUrl: "",
  },
  {
    id: 5,
    slug: "kopi-rona",
    title: "Kopi Rona",
    category: "Frontend",
    description:
      "Website profil coffee shop yang menonjolkan suasana ruang kerja nyaman, katalog menu kopi dan pastry, serta pengalaman visual yang hangat.",
    year: "2025",
    technologies: ["React", "Next.js", "Responsive UI", "Tailwind CSS"],
    repositoryUrl: "#",
    liveDemoUrl: "https://coffe-shop-rona.vercel.app/",
    featured: false,
    visual: "interface",
    projectContext: "independent",
  },
  {
    id: 6,
    slug: "cloudkilat-web-redesign",
    title: "CloudKilat Web Redesign",
    category: "UI/UX",
    description:
      "Prototype hasil redesign menyeluruh website PT. Infinys (CloudKilat) yang dikerjakan selama PKL 4 bulan sebagai UI/UX Designer di tahun terakhir SMK.",
    year: "2023",
    technologies: ["Figma", "UI/UX Design", "Web Redesign", "Interactive Prototype"],
    repositoryUrl: "#",
    liveDemoUrl:
      "https://www.figma.com/proto/bke7oz9nU7QsYvLGOjsgCC/CLoud-kilat?node-id=1320-7173&starting-point-node-id=1320%3A7173",
    featured: false,
    visual: "wireframe",
    projectContext: "internship",
    partnerName: "PT. Infinys",
    partnerUrl: "",
  },
  {
    id: 7,
    slug: "retro-handheld-console-ui",
    title: "Retro Handheld Console UI",
    category: "UI/UX",
    description:
      "Prototype interaktif antarmuka konsol game retro (Game Boy) yang dibuat di Figma sebagai proyek mandiri dan eksplorasi desain di masa SMK.",
    year: "2022",
    technologies: ["Figma", "Retro UI", "Interactive Prototype", "Game UI"],
    repositoryUrl: "#",
    liveDemoUrl:
      "https://www.figma.com/proto/gejryIxY2WUTEIpNEZlWMb/Game-Boy-Design?node-id=2-40&starting-point-node-id=7%3A3964",
    featured: false,
    visual: "wireframe",
    projectContext: "independent",
  },
];

export const toolGroups = [
  { label: "Game Development", items: ["Unity", "Godot", "C#", "GDScript"] },
  { label: "Design", items: ["Figma", "Canva", "Framer", "Stitch"] },
  { label: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"] },
  { label: "Platform", items: ["Firebase", "Supabase", "GitHub", "Vercel"] },
  { label: "AI Tools", items: ["ChatGPT", "Claude", "Gemini", "DeepSeek", "Qwen", "v0", "Lovable"] },
];

export const timelineItems: TimelineItem[] = [
  {
    id: 1,
    year: "2026",
    kind: "experience",
    title: "Kerja Praktik (KP) — Sistem Operasional & HR",
    organization: "PT. Ranata Air Network",
    description:
      "Menjalani KP selama 2 bulan di semester 6 bersama rekan untuk membangun sistem operasional perusahaan, mulai dari absensi hingga manajemen seluruh karyawan.",
    previewImageUrl: null,
    linkUrl: "https://ranata-hr-demo.vercel.app/login",
    sortOrder: 0,
  },
  {
    id: 2,
    year: "2025",
    kind: "achievement",
    title: "Proyek Web, Game Profile & Freelance",
    organization: "Unjani & Proyek Mandiri",
    description:
      "Aktif mengerjakan tugas besar mata kuliah, proyek pribadi, dan freelance — termasuk Kopi Rona, Grahita, MenuFlip, serta SemestaKos.",
    previewImageUrl: null,
    linkUrl: "",
    sortOrder: 1,
  },
  {
    id: 3,
    year: "2023",
    kind: "education",
    title: "S1 Informatika (Semester 7)",
    organization: "Universitas Jenderal Achmad Yani (Unjani)",
    description:
      "Melanjutkan studi S1 Informatika di Unjani setelah lulus SMK, dengan fokus pengembangan web, UI/UX, game, dan alur kerja berbantuan AI.",
    previewImageUrl: null,
    linkUrl: "",
    sortOrder: 2,
  },
  {
    id: 4,
    year: "2023",
    kind: "experience",
    title: "PKL — UI & UX Designer",
    organization: "PT. Infinys",
    description:
      "Menjalani PKL selama 4 bulan di tahun terakhir SMK dengan tanggung jawab mendesain ulang keseluruhan website perusahaan (CloudKilat).",
    previewImageUrl: null,
    linkUrl:
      "https://www.figma.com/proto/bke7oz9nU7QsYvLGOjsgCC/CLoud-kilat?node-id=1320-7173&starting-point-node-id=1320%3A7173",
    sortOrder: 3,
  },
  {
    id: 5,
    year: "2020",
    kind: "education",
    title: "SMKN 1 Cimahi (Lulus 2023)",
    organization: "SMKN 1 Cimahi",
    description:
      "Menempuh pendidikan selama 3 tahun hingga lulus pada 2023, sembari mengerjakan berbagai proyek dan prototype mandiri sebagai latihan.",
    previewImageUrl: null,
    linkUrl: "",
    sortOrder: 4,
  },
];
