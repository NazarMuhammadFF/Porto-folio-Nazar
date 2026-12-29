import type { Project, Skill, TimelineItem } from "../types/portfolio";
import type { ToolGroupTranslations } from "../lib/i18n-content";

export const skills: Skill[] = [
  {
    number: "01",
    title: "Game Development",
    description: "Designing gameplay mechanics, systems, interfaces, and player-focused experiences.",
    technologies: ["Unity", "Godot", "C#", "GDScript"],
    accent: "game",
    translations: {
      en: {
        title: "Game Development",
        description: "Designing gameplay mechanics, systems, interfaces, and player-focused experiences.",
      },
      id: {
        title: "Pengembangan Game",
        description: "Merancang mekanik gameplay, sistem, antarmuka, dan pengalaman yang berfokus pada pemain.",
      },
    },
  },
  {
    number: "02",
    title: "UI/UX Design",
    description: "Creating user flows, wireframes, prototypes, and consistent interface systems.",
    technologies: ["Figma", "Framer", "Canva", "Jira"],
    accent: "design",
    translations: {
      en: {
        title: "UI/UX Design",
        description: "Creating user flows, wireframes, prototypes, and consistent interface systems.",
      },
      id: {
        title: "Desain UI/UX",
        description: "Membuat alur pengguna, wireframe, prototipe, dan sistem antarmuka yang konsisten.",
      },
    },
  },
  {
    number: "03",
    title: "AI Development",
    description: "Using modern AI tools and integrations to accelerate application development and creative workflows.",
    technologies: ["ChatGPT", "Claude", "Gemini", "AI API", "Prompt Engineering"],
    accent: "ai",
    translations: {
      en: {
        title: "AI Development",
        description: "Using modern AI tools and integrations to accelerate application development and creative workflows.",
      },
      id: {
        title: "Pengembangan AI",
        description: "Memanfaatkan tools dan integrasi AI modern untuk mempercepat pengembangan aplikasi dan alur kerja kreatif.",
      },
    },
  },
  {
    number: "04",
    title: "Frontend Development",
    description: "Building responsive and interactive interfaces using modern web technologies.",
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    accent: "frontend",
    translations: {
      en: {
        title: "Frontend Development",
        description: "Building responsive and interactive interfaces using modern web technologies.",
      },
      id: {
        title: "Pengembangan Frontend",
        description: "Membangun antarmuka responsif dan interaktif menggunakan teknologi web modern.",
      },
    },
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
    coverImageUrl: "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-ranata-hr-v2.mp4",
    featured: true,
    developmentStage: "completed",
    visual: "interface",
    projectContext: "internship",
    partnerName: "PT. Ranata Air Network",
    partnerUrl: "",
    translations: {
      en: {
        description:
          "Internal operational system for PT. Ranata Air Network covering attendance through full employee data management, built collaboratively during an internship.",
        caseStudyRole: "Fullstack & UI/UX (Internship Team)",
        caseStudyChallenge:
          "Attendance tracking and employee data management still needed a unified, easy-to-use digital workflow for daily operations.",
        caseStudySolution:
          "Built an integrated operational web application spanning attendance modules to full employee record management during a 2-month internship.",
        partnerName: "PT. Ranata Air Network",
      },
      id: {
        description:
          "Sistem operasional internal PT. Ranata Air Network yang mencakup absensi hingga manajemen data seluruh karyawan, dibangun bersama tim saat Kerja Praktik.",
        caseStudyRole: "Fullstack & UI/UX (Tim KP)",
        caseStudyChallenge:
          "Proses absensi dan manajemen data karyawan masih membutuhkan alur digital terpadu yang mudah dipakai untuk operasional harian.",
        caseStudySolution:
          "Membangun aplikasi web operasional terintegrasi dari modul absensi hingga pengelolaan data seluruh karyawan selama KP 2 bulan.",
        partnerName: "PT. Ranata Air Network",
      },
    },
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
    coverImageUrl: "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-semestakos.mp4",
    featured: false,
    developmentStage: "completed",
    visual: "network",
    projectContext: "independent",
    translations: {
      en: {
        description:
          "SaaS platform and boarding-house management bot that automates property, room, and administrative workflows.",
        caseStudyRole: "Solo Developer",
        caseStudyChallenge:
          "Managing boarding-house units, rooms, and administration is often fragmented and time-consuming when handled manually.",
        caseStudySolution:
          "Designed a boarding-house management SaaS integrated with bot automation to streamline record-keeping and daily workflows.",
      },
      id: {
        description:
          "Platform SaaS dan bot manajemen kos untuk membantu pengelolaan hunian, kamar, dan alur administrasi secara otomatis.",
        caseStudyRole: "Solo Developer",
        caseStudyChallenge:
          "Pengelolaan data unit, kamar, dan administrasi kos sering tersebar dan memakan waktu jika dilakukan manual.",
        caseStudySolution:
          "Merancang aplikasi SaaS manajemen kos terintegrasi bot otomatisasi agar pencatatan dan alur kerja lebih ringkas.",
      },
    },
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
    coverImageUrl: "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-menuflip.mp4",
    featured: false,
    developmentStage: "in_development",
    visual: "interface",
    projectContext: "independent",
    translations: {
      en: {
        description:
          "Interactive digital menu-book SaaS platform powered by PDF flipbooks for restaurants and cafes (actively developed personal project).",
        caseStudyRole: "Solo Developer",
        caseStudyChallenge:
          "Restaurants and cafes need a digital menu that feels as natural to browse as a printed book without added friction.",
        caseStudySolution:
          "Developing a responsive PDF flipbook digital menu SaaS platform that continues to be refined.",
      },
      id: {
        description:
          "Platform SaaS buku menu digital interaktif berbasis PDF flipbook untuk restoran dan kafe (proyek pribadi yang masih aktif dikembangkan).",
        caseStudyRole: "Solo Developer",
        caseStudyChallenge:
          "Restoran dan kafe membutuhkan menu digital yang tetap nyaman dibuka layaknya buku menu fisik tanpa ribet.",
        caseStudySolution:
          "Mengembangkan platform SaaS menu digital berbasis flipbook PDF yang responsif dan sedang terus disempurnakan.",
      },
    },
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
    coverImageUrl: "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-grahita.mp4",
    featured: false,
    developmentStage: "completed",
    visual: "terrain",
    projectContext: "collaboration",
    partnerName: "Tugas Besar Unjani",
    partnerUrl: "",
    translations: {
      en: {
        description:
          "Surreal game profile website and interactive storybook built from geometric and organic shapes — created as a university coursework project.",
        caseStudyRole: "Web Developer & Visual Designer",
        caseStudyChallenge:
          "Translating a surreal game concept into a web profile experience that feels alive and narrative-driven.",
        caseStudySolution:
          "Built an interactive web storybook composed of geometric and organic visual forms for a major university coursework project.",
        partnerName: "Unjani Coursework Project",
      },
      id: {
        description:
          "Website profil game dan storybook interaktif bernuansa surealis dari bentuk geometris dan organik — dibuat sebagai tugas besar mata kuliah.",
        caseStudyRole: "Web Developer & Visual Designer",
        caseStudyChallenge:
          "Menyajikan konsep game bernuansa surealis ke dalam pengalaman web profil yang terasa hidup dan bercerita.",
        caseStudySolution:
          "Membangun web storybook interaktif berbasis komposisi bentuk geometris dan organik untuk tugas besar mata kuliah.",
        partnerName: "Tugas Besar Unjani",
      },
    },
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
    coverImageUrl: "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-kopi-rona.mp4",
    featured: false,
    developmentStage: "completed",
    visual: "interface",
    projectContext: "independent",
    translations: {
      en: {
        description:
          "Coffee shop profile website highlighting a cozy workspace atmosphere, coffee and pastry menu catalog, and a warm visual experience.",
        caseStudyRole: "Frontend Developer & Designer",
        caseStudyChallenge:
          "Conveying a welcoming coffee shop identity tailored for both working and relaxing in a responsive digital format.",
        caseStudySolution:
          "Designed and built the Kopi Rona profile website featuring menu highlights, ambiance storytelling, and lightweight navigation.",
      },
      id: {
        description:
          "Website profil coffee shop yang menonjolkan suasana ruang kerja nyaman, katalog menu kopi dan pastry, serta pengalaman visual yang hangat.",
        caseStudyRole: "Frontend Developer & Designer",
        caseStudyChallenge:
          "Menghadirkan identitas coffee shop yang ramah untuk bekerja dan bersantai secara digital dan responsif.",
        caseStudySolution:
          "Merancang serta membangun halaman web profil Kopi Rona lengkap dengan sorotan menu, suasana, dan navigasi ringan.",
      },
    },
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
    coverImageUrl: "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-cloudkilat.mp4",
    featured: false,
    developmentStage: "prototype",
    visual: "wireframe",
    projectContext: "internship",
    partnerName: "PT. Infinys",
    partnerUrl: "",
    translations: {
      en: {
        description:
          "Full website redesign prototype for PT. Infinys (CloudKilat), completed during a 4-month UI/UX Designer internship in the final year of vocational high school.",
        caseStudyRole: "UI/UX Designer Intern",
        caseStudyChallenge:
          "The legacy website needed a complete overhaul so cloud service information would be clearer and visually consistent.",
        caseStudySolution:
          "Redesigned the full page structure, UI components, and interactive Figma prototype during a 4-month internship.",
        partnerName: "PT. Infinys",
      },
      id: {
        description:
          "Prototype hasil redesign menyeluruh website PT. Infinys (CloudKilat) yang dikerjakan selama PKL 4 bulan sebagai UI/UX Designer di tahun terakhir SMK.",
        caseStudyRole: "UI/UX Designer Intern",
        caseStudyChallenge:
          "Tampilan website lama perlu diperbarui menyeluruh agar informasi layanan cloud lebih mudah dipahami dan konsisten.",
        caseStudySolution:
          "Mendesain ulang keseluruhan struktur halaman, komponen UI, dan prototype interaktif di Figma selama PKL 4 bulan.",
        partnerName: "PT. Infinys",
      },
    },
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
    coverImageUrl: "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-retro-handheld.mp4",
    featured: false,
    developmentStage: "prototype",
    visual: "wireframe",
    projectContext: "independent",
    translations: {
      en: {
        description:
          "Interactive retro handheld game console UI prototype (Game Boy) crafted in Figma as an independent design exploration during vocational high school.",
        caseStudyRole: "UI Designer",
        caseStudyChallenge:
          "Practicing fine visual details, tactile button layouts, and interactive prototyping for a classic hardware theme in Figma.",
        caseStudySolution:
          "Created a complete interactive retro game console prototype as a self-directed design exercise during high school.",
      },
      id: {
        description:
          "Prototype interaktif antarmuka konsol game retro (Game Boy) yang dibuat di Figma sebagai proyek mandiri dan eksplorasi desain di masa SMK.",
        caseStudyRole: "UI Designer",
        caseStudyChallenge:
          "Melatih detail visual, tata letak tombol, dan interaksi prototipe bertema perangkat klasik di Figma.",
        caseStudySolution:
          "Membuat prototype konsol game retro interaktif lengkap sebagai proyek latihan mandiri di masa SMK.",
      },
    },
  },
];

export const toolGroups: Array<{
  label: string;
  items: string[];
  translations?: ToolGroupTranslations;
}> = [
  {
    label: "Game Development",
    items: ["Unity", "Godot", "C#", "GDScript"],
    translations: { en: { label: "Game Development" }, id: { label: "Pengembangan Game" } },
  },
  {
    label: "Design",
    items: ["Figma", "Canva", "Framer", "Stitch"],
    translations: { en: { label: "Design" }, id: { label: "Desain" } },
  },
  {
    label: "Frontend",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
    translations: { en: { label: "Frontend" }, id: { label: "Frontend" } },
  },
  {
    label: "Platform",
    items: ["Firebase", "Supabase", "GitHub", "Vercel"],
    translations: { en: { label: "Platform" }, id: { label: "Platform" } },
  },
  {
    label: "AI Tools",
    items: ["ChatGPT", "Claude", "Gemini", "DeepSeek", "Qwen", "v0", "Lovable"],
    translations: { en: { label: "AI Tools" }, id: { label: "Tools AI" } },
  },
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
    translations: {
      en: {
        title: "Internship (KP) — Operations & HR System",
        organization: "PT. Ranata Air Network",
        description:
          "Completed a 2-month internship during semester 6 with a teammate to build the company's internal operations system, from attendance tracking to full employee management.",
      },
      id: {
        title: "Kerja Praktik (KP) — Sistem Operasional & HR",
        organization: "PT. Ranata Air Network",
        description:
          "Menjalani KP selama 2 bulan di semester 6 bersama rekan untuk membangun sistem operasional perusahaan, mulai dari absensi hingga manajemen seluruh karyawan.",
      },
    },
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
    translations: {
      en: {
        title: "Web, Game Profile & Freelance Projects",
        organization: "Unjani & Independent Projects",
        description:
          "Actively delivered university coursework, personal products, and freelance builds — including Kopi Rona, Grahita, MenuFlip, and SemestaKos.",
      },
      id: {
        title: "Proyek Web, Game Profile & Freelance",
        organization: "Unjani & Proyek Mandiri",
        description:
          "Aktif mengerjakan tugas besar mata kuliah, proyek pribadi, dan freelance — termasuk Kopi Rona, Grahita, MenuFlip, serta SemestaKos.",
      },
    },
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
    translations: {
      en: {
        title: "B.Sc. in Informatics (Semester 7)",
        organization: "Universitas Jenderal Achmad Yani (Unjani)",
        description:
          "Pursuing a bachelor's degree in Informatics at Unjani after vocational high school, focusing on web development, UI/UX, games, and AI-assisted workflows.",
      },
      id: {
        title: "S1 Informatika (Semester 7)",
        organization: "Universitas Jenderal Achmad Yani (Unjani)",
        description:
          "Melanjutkan studi S1 Informatika di Unjani setelah lulus SMK, dengan fokus pengembangan web, UI/UX, game, dan alur kerja berbantuan AI.",
      },
    },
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
    translations: {
      en: {
        title: "Internship (PKL) — UI & UX Designer",
        organization: "PT. Infinys",
        description:
          "Completed a 4-month vocational high school internship responsible for redesigning the entire company website (CloudKilat).",
      },
      id: {
        title: "PKL — UI & UX Designer",
        organization: "PT. Infinys",
        description:
          "Menjalani PKL selama 4 bulan di tahun terakhir SMK dengan tanggung jawab mendesain ulang keseluruhan website perusahaan (CloudKilat).",
      },
    },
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
    translations: {
      en: {
        title: "SMKN 1 Cimahi (Class of 2023)",
        organization: "SMKN 1 Cimahi",
        description:
          "Completed 3 years of vocational high school education graduating in 2023, while building self-directed projects and UI prototypes for practice.",
      },
      id: {
        title: "SMKN 1 Cimahi (Lulus 2023)",
        organization: "SMKN 1 Cimahi",
        description:
          "Menempuh pendidikan selama 3 tahun hingga lulus pada 2023, sembari mengerjakan berbagai proyek dan prototype mandiri sebagai latihan.",
      },
    },
  },
];
