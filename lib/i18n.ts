import type {
  ProjectContext,
  ProjectDevelopmentStage,
  TimelineItemKind,
} from "../types/portfolio";

export type Locale = "en" | "id";
export type ThemeMode = "dark" | "light";

export const dictionaries = {
  en: {
    common: {
      draftBanner: "Draft preview mode active — only admins can see draft content.",
      managePreview: "Manage Preview",
      primaryNav: "Primary navigation",
      mobileNav: "Mobile navigation",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      backHome: "back to home",
      switchLangAria: "Switch language to Indonesian",
      switchLangTitle: "Switch to Bahasa Indonesia",
      switchThemeLightAria: "Switch to light mode",
      switchThemeDarkAria: "Switch to dark mode",
      lightLabel: "Light",
      darkLabel: "Dark",
      socialLinks: "Social links",
      profileCardFor: "Profile card for",
      coverPlaceholderFor: "Cover placeholder for",
      repositorySuffix: "repository",
    },
    meta: {
      title: "Nazar Muhammad Fikri Fadillah | Game Developer & Digital Creator",
      description:
        "Portfolio of Nazar Muhammad Fikri Fadillah: game development, UI/UX design, AI development, and frontend engineering.",
      ogAlt: "Nazar portfolio social preview",
      notFoundTitle: "Project not found | Nazar Portfolio",
      siteName: "Nazar Portfolio",
    },
    nav: {
      home: "Home",
      skills: "Skills",
      projects: "Projects",
      process: "Process",
      about: "About",
      contact: "Contact",
      downloadCv: "Download CV",
    },
    hero: {
      greeting: "Hello, I'm Nazar.",
      headline: "I turn ideas into",
      highlight: "interactive digital experiences.",
      currentlyLabel: "Currently creating as",
      roles: [
        "Game Developer",
        "UI/UX Designer",
        "AI Developer",
        "Frontend Developer",
      ],
      description:
        "Informatics student blending game development, UI/UX design, AI-assisted workflows, and frontend engineering to craft interactive digital products.",
      exploreWork: "Explore My Work",
      downloadCv: "Download CV",
      findMeOn: "Find me on",
      basedIn: "Based in Indonesia",
      openToBuild: "Open to build",
      scrollToExplore: "SCROLL TO EXPLORE",
      indexTag: "NMFF / PORTFOLIO 2026",
    },
    skills: {
      eyebrow: "Disciplines",
      title: "Explore My Skills",
      description: "Four disciplines, one approach: turning ideas into meaningful digital products.",
      explore: "Explore",
      close: "Close",
      viewProjects: "Projects",
      orbitHint: "Hover a badge to pause · Esc to close",
      toolsLabel: "tools",
    },
    featured: {
      eyebrow: "Selected Case",
      title: "Featured Project",
      badge: "Featured Project",
      inDev: "In Development",
      stages: {
        completed: "Completed",
        in_development: "In Development",
        prototype: "Prototype",
      },
      role: "Role",
      status: "Status",
      year: "Year",
      context: "Context",
      partner: "Partner",
      fallbackRole: "Game Developer",
      fallbackCategory: "Game development / systems design",
      fallbackDescription:
        "An interactive game project combining gameplay programming, game mechanics, UI/UX design, and player-focused experience design.",
      viewCaseStudy: "View Case Study",
      viewRepo: "View Repository",
    },
    projects: {
      eyebrow: "Project Index",
      title: "Selected Projects",
      description: "A working archive of interactive products, interfaces, and experiments.",
      searchPlaceholder: "Search projects or tech...",
      clearSearch: "Clear search",
      filterAria: "Filter projects",
      emptyPrefix: "No projects match filter",
      emptyKeyword: "and keyword",
      resetFilter: "Reset Filter",
      viewProject: "View Project",
      all: "All",
      contextLabels: {
        independent: "Independent",
        internship: "Internship",
        collaboration: "Collaboration",
      },
    },
    projectDetail: {
      backToProjects: "Back to Projects",
      draftBadge: "DRAFT",
      partnerLabel: "Partner:",
      liveDemo: "Live Demo",
      repository: "Repository",
      roleHeading: "Role",
      challengeHeading: "Challenge",
      solutionHeading: "Solution",
      fallbackRoleSuffix: "Developer & Designer",
      fallbackChallenge:
        "Designing intuitive workflows, interfaces, and core systems that stay flexible and maintainable as the product grows.",
      fallbackSolution:
        "Building a modular architecture with rapid iterations grounded in user needs and hands-on prototype evaluation.",
      galleryHeading: "Project Gallery",
      screenshotLabel: "screenshot",
      openOnBehance: "Open on Behance",
      relatedHeading: "More Projects",
      viewAll: "View all",
      viewCaseStudy: "View Case Study",
    },
    process: {
      eyebrow: "Method",
      title: "How I Turn Ideas Into Products",
      steps: [
        { title: "Understand", description: "Understanding the problem, users, and project objectives." },
        { title: "Plan", description: "Defining features, priorities, user flows, and project direction." },
        { title: "Design", description: "Creating wireframes, prototypes, and a consistent visual system." },
        { title: "Build", description: "Turning the planned experience into a functional product." },
        { title: "Test", description: "Checking functionality, usability, and the overall user experience." },
        { title: "Improve", description: "Refining the product based on testing and feedback." },
      ],
    },
    about: {
      eyebrow: "About",
      title: "A Little About Me",
      description:
        "I am an Informatics student who enjoys turning ideas into interactive products through game development, visual design, frontend technology, and AI-assisted workflows.",
      moreAboutMe: "Contact Me",
      currentBase: "Current base",
      timelineTitle: "Career & Build Log",
      timelineHint: "Hover any entry on desktop to preview what was built or achieved.",
      timelineKinds: {
        project: "Project",
        experience: "Experience",
        achievement: "Achievement",
        certification: "Certification",
        education: "Education",
      },
      statuses: [
        "Informatics Student",
        "Based in Indonesia",
        "Open for Internship",
        "Open for Freelance",
        "Open for Collaboration",
      ],
    },
    footer: {
      backToTop: "Back to top",
      disciplines: [
        "Game Development",
        "UI/UX Design",
        "AI Development",
        "Frontend Development",
      ],
    },
    contact: {
      eyebrow: "Start a conversation",
      title: "Have an idea or opportunity in mind?",
      description: "Let's discuss games, interfaces, applications, or creative digital projects.",
      contactMe: "Contact Me",
      sendEmail: "Send an Email",
      whatsapp: "WhatsApp",
      copyEmail: "Copy Email",
      copiedEmail: "Copied!",
      copyEmailFailed: "Could not copy automatically. Please copy:",
      emailHintPrefix: "Mail app didn't open? Copy",
      emailHintSuffix: "or use the form below.",
      formName: "Name",
      formNamePlaceholder: "Your name",
      formEmail: "Email",
      formEmailPlaceholder: "name@email.com",
      formMessage: "Message",
      formMessagePlaceholder: "Tell me about your idea, project, or question...",
      send: "Send Message",
      sending: "Sending...",
      sentOk: "Message sent! Thanks for reaching out.",
      sentErr: "Failed to send message.",
      connErr: "Connection failed. Please try Email or WhatsApp.",
      errors: {
        invalid_payload: "Invalid payload.",
        invalid_json: "Invalid JSON payload.",
        rate_limited: "Too many messages sent. Please try again in a few minutes.",
        invalid_name: "Name must be between 2 and 100 characters.",
        invalid_email: "Please enter a valid email address.",
        invalid_body: "Message must be between 10 and 2000 characters.",
        db_unavailable:
          "Message storage is currently unavailable (D1 is not connected). Please reach out via Email or WhatsApp.",
        table_not_ready:
          "Message storage is not ready yet on D1. Please reach out via Email or WhatsApp for now.",
      },
    },
  },
  id: {
    common: {
      draftBanner: "Mode Preview Draft aktif — hanya admin yang melihat konten draft.",
      managePreview: "Kelola Preview",
      primaryNav: "Navigasi utama",
      mobileNav: "Navigasi seluler",
      openMenu: "Buka menu navigasi",
      closeMenu: "Tutup menu navigasi",
      backHome: "kembali ke beranda",
      switchLangAria: "Ganti bahasa ke Inggris",
      switchLangTitle: "Ganti ke Bahasa Inggris",
      switchThemeLightAria: "Ganti ke mode terang",
      switchThemeDarkAria: "Ganti ke mode gelap",
      lightLabel: "Terang",
      darkLabel: "Gelap",
      socialLinks: "Tautan sosial",
      profileCardFor: "Kartu profil untuk",
      coverPlaceholderFor: "Cover sementara untuk",
      repositorySuffix: "repositori",
    },
    meta: {
      title: "Nazar Muhammad Fikri Fadillah | Game Developer & Kreator Digital",
      description:
        "Portofolio Nazar Muhammad Fikri Fadillah: pengembangan game, desain UI/UX, pengembangan AI, dan rekayasa frontend.",
      ogAlt: "Pratinjau sosial portofolio Nazar",
      notFoundTitle: "Proyek tidak ditemukan | Nazar Portfolio",
      siteName: "Nazar Portfolio",
    },
    nav: {
      home: "Beranda",
      skills: "Keahlian",
      projects: "Proyek",
      process: "Proses",
      about: "Tentang",
      contact: "Kontak",
      downloadCv: "Unduh CV",
    },
    hero: {
      greeting: "Halo, saya Nazar.",
      headline: "Saya mengubah ide menjadi",
      highlight: "pengalaman digital interaktif.",
      currentlyLabel: "Saat ini berkarya sebagai",
      roles: [
        "Pengembang Game",
        "Desainer UI/UX",
        "Pengembang AI",
        "Pengembang Frontend",
      ],
      description:
        "Mahasiswa Informatika yang memadukan game development, UI/UX design, AI-assisted workflows, dan frontend development untuk membangun produk digital yang interaktif dan fungsional.",
      exploreWork: "Lihat Karya Saya",
      downloadCv: "Unduh CV",
      findMeOn: "Temukan saya di",
      basedIn: "Berbasis di Indonesia",
      openToBuild: "Siap berkolaborasi",
      scrollToExplore: "GULIR UNTUK MENJELAJAH",
      indexTag: "NMFF / PORTOFOLIO 2026",
    },
    skills: {
      eyebrow: "Disiplin",
      title: "Jelajahi Keahlian Saya",
      description: "Empat disiplin, satu pendekatan: mengubah ide menjadi produk digital yang bermakna.",
      explore: "Lihat",
      close: "Tutup",
      viewProjects: "Proyek",
      orbitHint: "Arahkan ke badge untuk jeda · Esc untuk tutup",
      toolsLabel: "tools",
    },
    featured: {
      eyebrow: "Studi Kasus Pilihan",
      title: "Proyek Unggulan",
      badge: "Proyek Unggulan",
      inDev: "Sedang Dikembangkan",
      stages: {
        completed: "Selesai",
        in_development: "Sedang Dikembangkan",
        prototype: "Prototipe",
      },
      role: "Peran",
      status: "Status",
      year: "Tahun",
      context: "Konteks",
      partner: "Mitra",
      fallbackRole: "Pengembang Game",
      fallbackCategory: "Pengembangan game / desain sistem",
      fallbackDescription:
        "Proyek game interaktif yang memadukan pemrograman gameplay, mekanik permainan, desain UI/UX, dan pengalaman yang berfokus pada pemain.",
      viewCaseStudy: "Lihat Studi Kasus",
      viewRepo: "Lihat Repository",
    },
    projects: {
      eyebrow: "Indeks Proyek",
      title: "Proyek Pilihan",
      description: "Arsip aktif produk interaktif, antarmuka, dan eksperimen teknologi.",
      searchPlaceholder: "Cari proyek atau teknologi...",
      clearSearch: "Hapus pencarian",
      filterAria: "Filter proyek",
      emptyPrefix: "Tidak ada proyek yang cocok dengan filter",
      emptyKeyword: "dan kata kunci",
      resetFilter: "Reset Filter",
      viewProject: "Lihat Proyek",
      all: "Semua",
      contextLabels: {
        independent: "Mandiri",
        internship: "Magang",
        collaboration: "Kerjasama",
      },
    },
    projectDetail: {
      backToProjects: "Kembali ke Proyek",
      draftBadge: "DRAFT",
      partnerLabel: "Mitra:",
      liveDemo: "Demo Langsung",
      repository: "Repository",
      roleHeading: "Peran",
      challengeHeading: "Tantangan",
      solutionHeading: "Solusi",
      fallbackRoleSuffix: "Developer & Designer",
      fallbackChallenge:
        "Merancang alur kerja, antarmuka, dan sistem inti yang mudah digunakan sekaligus tetap fleksibel untuk dikembangkan.",
      fallbackSolution:
        "Membangun arsitektur modular dengan iterasi cepat berdasarkan kebutuhan pengguna serta evaluasi langsung pada prototipe.",
      galleryHeading: "Galeri Proyek",
      screenshotLabel: "tangkapan layar",
      openOnBehance: "Buka di Behance",
      relatedHeading: "Proyek Lainnya",
      viewAll: "Lihat semua",
      viewCaseStudy: "Lihat Studi Kasus",
    },
    process: {
      eyebrow: "Metode",
      title: "Cara Saya Mengubah Ide Menjadi Produk",
      steps: [
        { title: "Pahami", description: "Memahami masalah, pengguna, dan tujuan proyek." },
        { title: "Rencanakan", description: "Menentukan fitur, prioritas, alur pengguna, dan arah proyek." },
        { title: "Desain", description: "Membuat wireframe, prototipe, dan sistem visual yang konsisten." },
        { title: "Bangun", description: "Mengubah rencana pengalaman menjadi produk fungsional." },
        { title: "Uji", description: "Memeriksa fungsionalitas, kegunaan, dan pengalaman pengguna secara menyeluruh." },
        { title: "Sempurnakan", description: "Menyempurnakan produk berdasarkan hasil uji dan masukan." },
      ],
    },
    about: {
      eyebrow: "Tentang",
      title: "Tentang Saya",
      description:
        "Saya adalah mahasiswa Informatika yang senang mengubah ide menjadi produk interaktif melalui game development, desain visual, frontend technology, dan workflow berbantuan AI.",
      moreAboutMe: "Hubungi Saya",
      currentBase: "Lokasi saat ini",
      timelineTitle: "Perjalanan & Rekam Karya",
      timelineHint: "Arahkan kursor ke item (desktop) untuk melihat preview karya atau pencapaian.",
      timelineKinds: {
        project: "Proyek",
        experience: "Pengalaman",
        achievement: "Pencapaian",
        certification: "Sertifikasi",
        education: "Pendidikan",
      },
      statuses: [
        "Mahasiswa Informatika",
        "Berbasis di Indonesia",
        "Terbuka untuk Magang",
        "Terbuka untuk Freelance",
        "Terbuka untuk Kolaborasi",
      ],
    },
    footer: {
      backToTop: "Kembali ke atas",
      disciplines: [
        "Pengembangan Game",
        "Desain UI/UX",
        "Pengembangan AI",
        "Pengembangan Frontend",
      ],
    },
    contact: {
      eyebrow: "Mulai percakapan",
      title: "Punya ide atau peluang kolaborasi?",
      description: "Mari berdiskusi soal game, antarmuka, aplikasi, atau proyek digital kreatif.",
      contactMe: "Hubungi Saya",
      sendEmail: "Kirim Email",
      whatsapp: "WhatsApp",
      copyEmail: "Salin Email",
      copiedEmail: "Tersalin!",
      copyEmailFailed: "Gagal menyalin otomatis. Salin manual:",
      emailHintPrefix: "Aplikasi email tidak terbuka? Salin",
      emailHintSuffix: "atau kirim lewat form di bawah.",
      formName: "Nama",
      formNamePlaceholder: "Nama Anda",
      formEmail: "Email",
      formEmailPlaceholder: "nama@email.com",
      formMessage: "Pesan",
      formMessagePlaceholder: "Ceritakan ide, proyek, atau pertanyaan Anda...",
      send: "Kirim Pesan",
      sending: "Mengirim...",
      sentOk: "Pesan terkirim! Terima kasih sudah menghubungi saya.",
      sentErr: "Gagal mengirim pesan.",
      connErr: "Koneksi gagal. Silakan coba via Email atau WhatsApp.",
      errors: {
        invalid_payload: "Payload tidak valid.",
        invalid_json: "Payload JSON tidak valid.",
        rate_limited: "Terlalu banyak pesan dikirim. Silakan coba lagi beberapa menit lagi.",
        invalid_name: "Nama harus antara 2 hingga 100 karakter.",
        invalid_email: "Alamat email tidak valid.",
        invalid_body: "Pesan harus antara 10 hingga 2000 karakter.",
        db_unavailable:
          "Penyimpanan pesan belum aktif (D1 belum tersedia). Silakan hubungi via Email atau WhatsApp.",
        table_not_ready:
          "Tabel pesan belum siap di D1. Silakan hubungi sementara via Email atau WhatsApp.",
      },
    },
  },
} as const;

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? dictionaries.en;
}

export function getProjectContextLabel(
  context: ProjectContext | undefined,
  locale: Locale,
): string {
  if (!context) return "";
  return getDictionary(locale).projects.contextLabels[context] ?? "";
}

export function getProjectContextSearchTerms(
  context: ProjectContext | undefined,
): string[] {
  if (!context) return [];
  return [
    context,
    dictionaries.en.projects.contextLabels[context],
    dictionaries.id.projects.contextLabels[context],
  ];
}

export function hasPartnerContext(context: ProjectContext | undefined): boolean {
  return context === "internship" || context === "collaboration";
}

export function getProjectStageLabel(
  stage: ProjectDevelopmentStage | undefined,
  locale: Locale,
): string {
  const safeStage: ProjectDevelopmentStage =
    stage === "in_development" || stage === "prototype" ? stage : "completed";
  return getDictionary(locale).featured.stages[safeStage];
}

export function getTimelineKindLabel(
  kind: TimelineItemKind | "project",
  locale: Locale,
): string {
  return getDictionary(locale).about.timelineKinds[kind] ?? "";
}
