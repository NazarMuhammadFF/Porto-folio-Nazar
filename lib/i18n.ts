import type { ProjectContext, TimelineItemKind } from "../types/portfolio";

export type Locale = "en" | "id";
export type ThemeMode = "dark" | "light";

export const dictionaries = {
  en: {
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
      description:
        "Informatics student blending game development, UI/UX design, AI-assisted workflows, and frontend engineering to craft interactive digital products.",
      exploreWork: "Explore My Work",
      downloadCv: "Download CV",
      findMeOn: "Find me on",
      basedIn: "Based in Indonesia",
      openToBuild: "Open to build",
      scrollToExplore: "SCROLL TO EXPLORE",
    },
    skills: {
      eyebrow: "01 / Disciplines",
      title: "Explore My Skills",
      description: "Four disciplines, one approach: turning ideas into meaningful digital products.",
      explore: "Explore",
    },
    featured: {
      eyebrow: "02 / Selected Case",
      title: "Featured Game Project",
      badge: "Featured Project",
      inDev: "In Development",
      role: "Role",
      status: "Status",
      year: "Year",
      context: "Context",
      partner: "Partner",
      viewCaseStudy: "View Case Study",
      viewRepo: "View Repository",
    },
    projects: {
      eyebrow: "03 / Project Index",
      title: "Selected Projects",
      description: "A working archive of interactive products, interfaces, and experiments.",
      searchPlaceholder: "Search projects or tech...",
      clearSearch: "Clear search",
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
    process: {
      eyebrow: "04 / Method",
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
    tools: {
      eyebrow: "05 / Toolkit",
      title: "Tools I Work With",
      description: "A practical stack chosen around the product, not the trend.",
    },
    about: {
      eyebrow: "06 / About",
      title: "A Little About Me",
      description:
        "I am an Informatics student who enjoys turning ideas into interactive products through game development, visual design, frontend technology, and AI-assisted workflows.",
      moreAboutMe: "More About Me",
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
    },
    contact: {
      eyebrow: "07 / Start a conversation",
      title: "Have an idea or opportunity in mind?",
      description: "Let's discuss games, interfaces, applications, or creative digital projects.",
      contactMe: "Contact Me",
      sendEmail: "Send an Email",
      whatsapp: "WhatsApp",
      formName: "Name",
      formNamePlaceholder: "Your name",
      formEmail: "Email",
      formMessage: "Message",
      formMessagePlaceholder: "Tell me about your idea, project, or question...",
      send: "Send Message",
      sending: "Sending...",
      sentOk: "Message sent! Thanks for reaching out.",
      sentErr: "Failed to send message.",
      connErr: "Connection failed. Please try Email or WhatsApp.",
    },
  },
  id: {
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
      description:
        "Mahasiswa Informatika yang memadukan game development, UI/UX design, AI-assisted workflows, dan frontend development untuk membangun produk digital yang interaktif dan fungsional.",
      exploreWork: "Lihat Karya Saya",
      downloadCv: "Unduh CV",
      findMeOn: "Temukan saya di",
      basedIn: "Berbasis di Indonesia",
      openToBuild: "Siap berkolaborasi",
      scrollToExplore: "GULIR UNTUK MENJELAJAH",
    },
    skills: {
      eyebrow: "01 / Disiplin",
      title: "Jelajahi Keahlian Saya",
      description: "Empat disiplin, satu pendekatan: mengubah ide menjadi produk digital yang bermakna.",
      explore: "Lihat",
    },
    featured: {
      eyebrow: "02 / Studi Kasus Pilihan",
      title: "Proyek Game Unggulan",
      badge: "Proyek Unggulan",
      inDev: "Sedang Dikembangkan",
      role: "Peran",
      status: "Status",
      year: "Tahun",
      context: "Konteks",
      partner: "Mitra",
      viewCaseStudy: "Lihat Studi Kasus",
      viewRepo: "Lihat Repository",
    },
    projects: {
      eyebrow: "03 / Indeks Proyek",
      title: "Proyek Pilihan",
      description: "Arsip aktif produk interaktif, antarmuka, dan eksperimen teknologi.",
      searchPlaceholder: "Cari proyek atau teknologi...",
      clearSearch: "Hapus pencarian",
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
    process: {
      eyebrow: "04 / Metode",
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
    tools: {
      eyebrow: "05 / Perangkat",
      title: "Tools yang Saya Gunakan",
      description: "Stack praktis yang dipilih sesuai kebutuhan produk, bukan sekadar tren.",
    },
    about: {
      eyebrow: "06 / Tentang",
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
    },
    contact: {
      eyebrow: "07 / Mulai percakapan",
      title: "Punya ide atau peluang kolaborasi?",
      description: "Mari berdiskusi soal game, antarmuka, aplikasi, atau proyek digital kreatif.",
      contactMe: "Hubungi Saya",
      sendEmail: "Kirim Email",
      whatsapp: "WhatsApp",
      formName: "Nama",
      formNamePlaceholder: "Nama Anda",
      formEmail: "Email",
      formMessage: "Pesan",
      formMessagePlaceholder: "Ceritakan ide, proyek, atau pertanyaan Anda...",
      send: "Kirim Pesan",
      sending: "Mengirim...",
      sentOk: "Pesan terkirim! Terima kasih sudah menghubungi saya.",
      sentErr: "Gagal mengirim pesan.",
      connErr: "Koneksi gagal. Silakan coba via Email atau WhatsApp.",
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

export function getTimelineKindLabel(
  kind: TimelineItemKind | "project",
  locale: Locale,
): string {
  return getDictionary(locale).about.timelineKinds[kind] ?? "";
}
