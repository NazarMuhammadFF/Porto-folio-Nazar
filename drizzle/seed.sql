-- Idempotent initial seed for nazar-portfolio Cloudflare D1
-- Derived from data/portfolio.ts and db/seed-data.ts (bilingual EN/ID via translations_json).

INSERT OR IGNORE INTO `site_profile` (
  `id`, `display_name`, `full_name`, `hero_greeting`, `hero_headline`,
  `hero_highlight`, `hero_description`, `about_text`, `location_label`,
  `statuses_json`, `translations_json`, `email`, `phone`, `whatsapp_url`, `github_url`,
  `linkedin_url`, `cv_url`, `avatar_url`
) VALUES (
  1,
  'Nazar',
  'Nazar Muhammad Fikri Fadillah',
  'Hello, I''m Nazar.',
  'I turn ideas into',
  'interactive digital experiences.',
  'Mahasiswa S1 Informatika Unjani (Semester 7) & lulusan SMKN 1 Cimahi 2023 yang memadukan UI/UX design, frontend development, game development, dan workflow berbantuan AI untuk membangun produk digital nyata.',
  'Saya lulusan SMKN 1 Cimahi (2023) yang pernah menjalani PKL 4 bulan di PT. Infinys sebagai UI/UX Designer untuk mendesain ulang keseluruhan website perusahaan. Saat ini saya menempuh S1 Informatika semester 7 di Universitas Jenderal Achmad Yani (Unjani) dan telah menyelesaikan KP 2 bulan di PT. Ranata Air Network untuk membangun sistem operasional & manajemen karyawan, di samping berbagai proyek mata kuliah, pribadi, dan freelance.',
  'Indonesia / GMT+7',
  '["Informatics Student · Unjani","SMKN 1 Cimahi ''23","Based in Indonesia","Open for Freelance","Open for Collaboration"]',
  '{"en":{"heroGreeting":"Hello, I''m Nazar.","heroHeadline":"I turn ideas into","heroHighlight":"interactive digital experiences.","heroDescription":"Final-year Informatics student at Unjani (Semester 7) and SMKN 1 Cimahi ''23 graduate blending UI/UX design, frontend engineering, game development, and AI-assisted workflows to ship real digital products.","aboutText":"I graduated from SMKN 1 Cimahi (2023), where I completed a 4-month UI/UX Designer internship at PT. Infinys redesigning the entire company website. I am currently pursuing a B.Sc. in Informatics (semester 7) at Universitas Jenderal Achmad Yani (Unjani) and completed a 2-month internship at PT. Ranata Air Network building an internal operations and employee management system, alongside coursework, personal, and freelance projects.","statuses":["Informatics Student · Unjani","SMKN 1 Cimahi ''23","Based in Indonesia","Open for Freelance","Open for Collaboration"]},"id":{"heroGreeting":"Halo, saya Nazar.","heroHeadline":"Saya mengubah ide menjadi","heroHighlight":"pengalaman digital interaktif.","heroDescription":"Mahasiswa S1 Informatika Unjani (Semester 7) & lulusan SMKN 1 Cimahi 2023 yang memadukan UI/UX design, frontend development, game development, dan workflow berbantuan AI untuk membangun produk digital nyata.","aboutText":"Saya lulusan SMKN 1 Cimahi (2023) yang pernah menjalani PKL 4 bulan di PT. Infinys sebagai UI/UX Designer untuk mendesain ulang keseluruhan website perusahaan. Saat ini saya menempuh S1 Informatika semester 7 di Universitas Jenderal Achmad Yani (Unjani) dan telah menyelesaikan KP 2 bulan di PT. Ranata Air Network untuk membangun sistem operasional & manajemen karyawan, di samping berbagai proyek mata kuliah, pribadi, dan freelance.","statuses":["Mahasiswa Informatika · Unjani","SMKN 1 Cimahi ''23","Berbasis di Indonesia","Terbuka untuk Freelance","Terbuka untuk Kolaborasi"]}}',
  'nmuhammadfikrifadillah@gmail.com',
  '+62 858-7710-1785',
  'https://wa.me/6285877101785',
  'https://github.com/',
  'https://linkedin.com/',
  '/nazar-cv-placeholder.pdf',
  NULL
);

INSERT OR IGNORE INTO `projects` (
  `slug`, `title`, `category`, `description`, `year`, `technologies_json`,
  `repository_url`, `live_demo_url`, `cover_image_url`, `poster_offset_seconds`, `visual`, `development_stage`,
  `case_study_role`, `case_study_challenge`, `case_study_solution`,
  `project_context`, `partner_name`, `partner_url`, `translations_json`,
  `gallery_json`, `featured`, `status`, `sort_order`
) VALUES
  (
    'ranata-hr',
    'Ranata HR',
    'Frontend',
    'Sistem operasional internal PT. Ranata Air Network yang mencakup absensi hingga manajemen data seluruh karyawan, dibangun bersama tim saat Kerja Praktik.',
    '2026',
    '["Next.js","TypeScript","Operational System","UI/UX"]',
    '',
    'https://ranata-hr-demo.vercel.app/login',
    'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-ranata-hr-v2.mp4',
    NULL,
    'interface',
    'completed',
    'Fullstack & UI/UX (Tim KP)',
    'Proses absensi dan manajemen data karyawan masih membutuhkan alur digital terpadu yang mudah dipakai untuk operasional harian.',
    'Membangun aplikasi web operasional terintegrasi dari modul absensi hingga pengelolaan data seluruh karyawan selama KP 2 bulan.',
    'internship',
    'PT. Ranata Air Network',
    '',
    '{"en":{"description":"Internal operational system for PT. Ranata Air Network covering attendance through full employee data management, built collaboratively during an internship.","caseStudyRole":"Fullstack & UI/UX (Internship Team)","caseStudyChallenge":"Attendance tracking and employee data management still needed a unified, easy-to-use digital workflow for daily operations.","caseStudySolution":"Built an integrated operational web application spanning attendance modules to full employee record management during a 2-month internship.","partnerName":"PT. Ranata Air Network"},"id":{"description":"Sistem operasional internal PT. Ranata Air Network yang mencakup absensi hingga manajemen data seluruh karyawan, dibangun bersama tim saat Kerja Praktik.","caseStudyRole":"Fullstack & UI/UX (Tim KP)","caseStudyChallenge":"Proses absensi dan manajemen data karyawan masih membutuhkan alur digital terpadu yang mudah dipakai untuk operasional harian.","caseStudySolution":"Membangun aplikasi web operasional terintegrasi dari modul absensi hingga pengelolaan data seluruh karyawan selama KP 2 bulan.","partnerName":"PT. Ranata Air Network"}}',
    '[]',
    1,
    'published',
    0
  ),
  (
    'semestakos',
    'SemestaKos',
    'AI',
    'Platform SaaS dan bot manajemen kos untuk membantu pengelolaan hunian, kamar, dan alur administrasi secara otomatis.',
    '2026',
    '["SaaS","Bot Automation","Web App","AI Workflow"]',
    '',
    'https://kosan.swj.my.id/',
    'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-semestakos.mp4',
    NULL,
    'network',
    'completed',
    'Solo Developer',
    'Pengelolaan data unit, kamar, dan administrasi kos sering tersebar dan memakan waktu jika dilakukan manual.',
    'Merancang aplikasi SaaS manajemen kos terintegrasi bot otomatisasi agar pencatatan dan alur kerja lebih ringkas.',
    'independent',
    '',
    '',
    '{"en":{"description":"SaaS platform and boarding-house management bot that automates property, room, and administrative workflows.","caseStudyRole":"Solo Developer","caseStudyChallenge":"Managing boarding-house units, rooms, and administration is often fragmented and time-consuming when handled manually.","caseStudySolution":"Designed a boarding-house management SaaS integrated with bot automation to streamline record-keeping and daily workflows."},"id":{"description":"Platform SaaS dan bot manajemen kos untuk membantu pengelolaan hunian, kamar, dan alur administrasi secara otomatis.","caseStudyRole":"Solo Developer","caseStudyChallenge":"Pengelolaan data unit, kamar, dan administrasi kos sering tersebar dan memakan waktu jika dilakukan manual.","caseStudySolution":"Merancang aplikasi SaaS manajemen kos terintegrasi bot otomatisasi agar pencatatan dan alur kerja lebih ringkas."}}',
    '[]',
    0,
    'published',
    1
  ),
  (
    'menuflip',
    'MenuFlip',
    'Frontend',
    'Platform SaaS buku menu digital interaktif berbasis PDF flipbook untuk restoran dan kafe (proyek pribadi yang masih aktif dikembangkan).',
    '2026',
    '["Next.js","React","SaaS","PDF Flipbook"]',
    '',
    'https://manageresto-seven.vercel.app/',
    'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-menuflip.mp4',
    NULL,
    'interface',
    'in_development',
    'Solo Developer',
    'Restoran dan kafe membutuhkan menu digital yang tetap nyaman dibuka layaknya buku menu fisik tanpa ribet.',
    'Mengembangkan platform SaaS menu digital berbasis flipbook PDF yang responsif dan sedang terus disempurnakan.',
    'independent',
    '',
    '',
    '{"en":{"description":"Interactive digital menu-book SaaS platform powered by PDF flipbooks for restaurants and cafes (actively developed personal project).","caseStudyRole":"Solo Developer","caseStudyChallenge":"Restaurants and cafes need a digital menu that feels as natural to browse as a printed book without added friction.","caseStudySolution":"Developing a responsive PDF flipbook digital menu SaaS platform that continues to be refined."},"id":{"description":"Platform SaaS buku menu digital interaktif berbasis PDF flipbook untuk restoran dan kafe (proyek pribadi yang masih aktif dikembangkan).","caseStudyRole":"Solo Developer","caseStudyChallenge":"Restoran dan kafe membutuhkan menu digital yang tetap nyaman dibuka layaknya buku menu fisik tanpa ribet.","caseStudySolution":"Mengembangkan platform SaaS menu digital berbasis flipbook PDF yang responsif dan sedang terus disempurnakan."}}',
    '[]',
    0,
    'published',
    2
  ),
  (
    'grahita-the-burden-of-empathy',
    'Grahita: The Burden of Empathy',
    'Game',
    'Website profil game dan storybook interaktif bernuansa surealis dari bentuk geometris dan organik — dibuat sebagai tugas besar mata kuliah.',
    '2025',
    '["Web Design","Interactive Storybook","Game Profile","Frontend"]',
    '',
    'https://grahita-v1.vercel.app/',
    'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-grahita.mp4',
    NULL,
    'terrain',
    'completed',
    'Web Developer & Visual Designer',
    'Menyajikan konsep game bernuansa surealis ke dalam pengalaman web profil yang terasa hidup dan bercerita.',
    'Membangun web storybook interaktif berbasis komposisi bentuk geometris dan organik untuk tugas besar mata kuliah.',
    'collaboration',
    'Tugas Besar Unjani',
    '',
    '{"en":{"description":"Surreal game profile website and interactive storybook built from geometric and organic shapes — created as a university coursework project.","caseStudyRole":"Web Developer & Visual Designer","caseStudyChallenge":"Translating a surreal game concept into a web profile experience that feels alive and narrative-driven.","caseStudySolution":"Built an interactive web storybook composed of geometric and organic visual forms for a major university coursework project.","partnerName":"Unjani Coursework Project"},"id":{"description":"Website profil game dan storybook interaktif bernuansa surealis dari bentuk geometris dan organik — dibuat sebagai tugas besar mata kuliah.","caseStudyRole":"Web Developer & Visual Designer","caseStudyChallenge":"Menyajikan konsep game bernuansa surealis ke dalam pengalaman web profil yang terasa hidup dan bercerita.","caseStudySolution":"Membangun web storybook interaktif berbasis komposisi bentuk geometris dan organik untuk tugas besar mata kuliah.","partnerName":"Tugas Besar Unjani"}}',
    '[]',
    0,
    'published',
    3
  ),
  (
    'kopi-rona',
    'Kopi Rona',
    'Frontend',
    'Website profil coffee shop yang menonjolkan suasana ruang kerja nyaman, katalog menu kopi dan pastry, serta pengalaman visual yang hangat.',
    '2025',
    '["React","Next.js","Responsive UI","Tailwind CSS"]',
    '',
    'https://coffe-shop-rona.vercel.app/',
    'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-kopi-rona.mp4',
    NULL,
    'interface',
    'completed',
    'Frontend Developer & Designer',
    'Menghadirkan identitas coffee shop yang ramah untuk bekerja dan bersantai secara digital dan responsif.',
    'Merancang serta membangun halaman web profil Kopi Rona lengkap dengan sorotan menu, suasana, dan navigasi ringan.',
    'independent',
    '',
    '',
    '{"en":{"description":"Coffee shop profile website highlighting a cozy workspace atmosphere, coffee and pastry menu catalog, and a warm visual experience.","caseStudyRole":"Frontend Developer & Designer","caseStudyChallenge":"Conveying a welcoming coffee shop identity tailored for both working and relaxing in a responsive digital format.","caseStudySolution":"Designed and built the Kopi Rona profile website featuring menu highlights, ambiance storytelling, and lightweight navigation."},"id":{"description":"Website profil coffee shop yang menonjolkan suasana ruang kerja nyaman, katalog menu kopi dan pastry, serta pengalaman visual yang hangat.","caseStudyRole":"Frontend Developer & Designer","caseStudyChallenge":"Menghadirkan identitas coffee shop yang ramah untuk bekerja dan bersantai secara digital dan responsif.","caseStudySolution":"Merancang serta membangun halaman web profil Kopi Rona lengkap dengan sorotan menu, suasana, dan navigasi ringan."}}',
    '[]',
    0,
    'published',
    4
  ),
  (
    'cloudkilat-web-redesign',
    'CloudKilat Web Redesign',
    'UI/UX',
    'Prototype hasil redesign menyeluruh website PT. Infinys (CloudKilat) yang dikerjakan selama PKL 4 bulan sebagai UI/UX Designer di tahun terakhir SMK.',
    '2023',
    '["Figma","UI/UX Design","Web Redesign","Interactive Prototype"]',
    '',
    'https://www.figma.com/proto/bke7oz9nU7QsYvLGOjsgCC/CLoud-kilat?node-id=1320-7173&starting-point-node-id=1320%3A7173',
    'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-cloudkilat.mp4',
    NULL,
    'wireframe',
    'prototype',
    'UI/UX Designer Intern',
    'Tampilan website lama perlu diperbarui menyeluruh agar informasi layanan cloud lebih mudah dipahami dan konsisten.',
    'Mendesain ulang keseluruhan struktur halaman, komponen UI, dan prototype interaktif di Figma selama PKL 4 bulan.',
    'internship',
    'PT. Infinys',
    '',
    '{"en":{"description":"Full website redesign prototype for PT. Infinys (CloudKilat), completed during a 4-month UI/UX Designer internship in the final year of vocational high school.","caseStudyRole":"UI/UX Designer Intern","caseStudyChallenge":"The legacy website needed a complete overhaul so cloud service information would be clearer and visually consistent.","caseStudySolution":"Redesigned the full page structure, UI components, and interactive Figma prototype during a 4-month internship.","partnerName":"PT. Infinys"},"id":{"description":"Prototype hasil redesign menyeluruh website PT. Infinys (CloudKilat) yang dikerjakan selama PKL 4 bulan sebagai UI/UX Designer di tahun terakhir SMK.","caseStudyRole":"UI/UX Designer Intern","caseStudyChallenge":"Tampilan website lama perlu diperbarui menyeluruh agar informasi layanan cloud lebih mudah dipahami dan konsisten.","caseStudySolution":"Mendesain ulang keseluruhan struktur halaman, komponen UI, dan prototype interaktif di Figma selama PKL 4 bulan.","partnerName":"PT. Infinys"}}',
    '[]',
    0,
    'published',
    5
  ),
  (
    'retro-handheld-console-ui',
    'Retro Handheld Console UI',
    'UI/UX',
    'Prototype interaktif antarmuka konsol game retro (Game Boy) yang dibuat di Figma sebagai proyek mandiri dan eksplorasi desain di masa SMK.',
    '2022',
    '["Figma","Retro UI","Interactive Prototype","Game UI"]',
    '',
    'https://www.figma.com/proto/gejryIxY2WUTEIpNEZlWMb/Game-Boy-Design?node-id=2-40&starting-point-node-id=7%3A3964',
    'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-retro-handheld.mp4',
    NULL,
    'wireframe',
    'prototype',
    'UI Designer',
    'Melatih detail visual, tata letak tombol, dan interaksi prototipe bertema perangkat klasik di Figma.',
    'Membuat prototype konsol game retro interaktif lengkap sebagai proyek latihan mandiri di masa SMK.',
    'independent',
    '',
    '',
    '{"en":{"description":"Interactive retro handheld game console UI prototype (Game Boy) crafted in Figma as an independent design exploration during vocational high school.","caseStudyRole":"UI Designer","caseStudyChallenge":"Practicing fine visual details, tactile button layouts, and interactive prototyping for a classic hardware theme in Figma.","caseStudySolution":"Created a complete interactive retro game console prototype as a self-directed design exercise during high school."},"id":{"description":"Prototype interaktif antarmuka konsol game retro (Game Boy) yang dibuat di Figma sebagai proyek mandiri dan eksplorasi desain di masa SMK.","caseStudyRole":"UI Designer","caseStudyChallenge":"Melatih detail visual, tata letak tombol, dan interaksi prototipe bertema perangkat klasik di Figma.","caseStudySolution":"Membuat prototype konsol game retro interaktif lengkap sebagai proyek latihan mandiri di masa SMK."}}',
    '[]',
    0,
    'published',
    6
  );

INSERT INTO `skills` (`number`, `title`, `description`, `technologies_json`, `accent`, `translations_json`, `sort_order`)
SELECT * FROM (
  SELECT '01' AS number, 'Game Development' AS title, 'Designing gameplay mechanics, systems, interfaces, and player-focused experiences.' AS description, '["Unity","Godot","C#","GDScript"]' AS technologies_json, 'game' AS accent, '{"en":{"title":"Game Development","description":"Designing gameplay mechanics, systems, interfaces, and player-focused experiences."},"id":{"title":"Pengembangan Game","description":"Merancang mekanik gameplay, sistem, antarmuka, dan pengalaman yang berfokus pada pemain."}}' AS translations_json, 0 AS sort_order
  UNION ALL
  SELECT '02', 'UI/UX Design', 'Creating user flows, wireframes, prototypes, and consistent interface systems.', '["Figma","Framer","Canva","Jira"]', 'design', '{"en":{"title":"UI/UX Design","description":"Creating user flows, wireframes, prototypes, and consistent interface systems."},"id":{"title":"Desain UI/UX","description":"Membuat alur pengguna, wireframe, prototipe, dan sistem antarmuka yang konsisten."}}', 1
  UNION ALL
  SELECT '03', 'AI Development', 'Using modern AI tools and integrations to accelerate application development and creative workflows.', '["ChatGPT","Claude","Gemini","AI API","Prompt Engineering"]', 'ai', '{"en":{"title":"AI Development","description":"Using modern AI tools and integrations to accelerate application development and creative workflows."},"id":{"title":"Pengembangan AI","description":"Memanfaatkan tools dan integrasi AI modern untuk mempercepat pengembangan aplikasi dan alur kerja kreatif."}}', 2
  UNION ALL
  SELECT '04', 'Frontend Development', 'Building responsive and interactive interfaces using modern web technologies.', '["React","Next.js","TypeScript","Tailwind CSS"]', 'frontend', '{"en":{"title":"Frontend Development","description":"Building responsive and interactive interfaces using modern web technologies."},"id":{"title":"Pengembangan Frontend","description":"Membangun antarmuka responsif dan interaktif menggunakan teknologi web modern."}}', 3
) AS seed_skills
WHERE NOT EXISTS (SELECT 1 FROM `skills`);

INSERT INTO `tools` (`group_label`, `items_json`, `translations_json`, `sort_order`)
SELECT * FROM (
  SELECT 'Game Development' AS group_label, '["Unity","Godot","C#","GDScript"]' AS items_json, '{"en":{"label":"Game Development"},"id":{"label":"Pengembangan Game"}}' AS translations_json, 0 AS sort_order
  UNION ALL
  SELECT 'Design', '["Figma","Canva","Framer","Stitch"]', '{"en":{"label":"Design"},"id":{"label":"Desain"}}', 1
  UNION ALL
  SELECT 'Frontend', '["React","Next.js","TypeScript","Tailwind CSS","shadcn/ui"]', '{"en":{"label":"Frontend"},"id":{"label":"Frontend"}}', 2
  UNION ALL
  SELECT 'Platform', '["Firebase","Supabase","GitHub","Vercel"]', '{"en":{"label":"Platform"},"id":{"label":"Platform"}}', 3
  UNION ALL
  SELECT 'AI Tools', '["ChatGPT","Claude","Gemini","DeepSeek","Qwen","v0","Lovable"]', '{"en":{"label":"AI Tools"},"id":{"label":"Tools AI"}}', 4
) AS seed_tools
WHERE NOT EXISTS (SELECT 1 FROM `tools`);

INSERT INTO `timeline_items` (`year`, `kind`, `title`, `organization`, `description`, `preview_image_url`, `link_url`, `translations_json`, `sort_order`)
SELECT * FROM (
  SELECT '2026' AS year, 'experience' AS kind, 'Kerja Praktik (KP) — Sistem Operasional & HR' AS title, 'PT. Ranata Air Network' AS organization, 'Menjalani KP selama 2 bulan di semester 6 bersama rekan untuk membangun sistem operasional perusahaan, mulai dari absensi hingga manajemen seluruh karyawan.' AS description, NULL AS preview_image_url, 'https://ranata-hr-demo.vercel.app/login' AS link_url, '{"en":{"title":"Internship (KP) — Operations & HR System","organization":"PT. Ranata Air Network","description":"Completed a 2-month internship during semester 6 with a teammate to build the company''s internal operations system, from attendance tracking to full employee management."},"id":{"title":"Kerja Praktik (KP) — Sistem Operasional & HR","organization":"PT. Ranata Air Network","description":"Menjalani KP selama 2 bulan di semester 6 bersama rekan untuk membangun sistem operasional perusahaan, mulai dari absensi hingga manajemen seluruh karyawan."}}' AS translations_json, 0 AS sort_order
  UNION ALL
  SELECT '2025', 'achievement', 'Proyek Web, Game Profile & Freelance', 'Unjani & Proyek Mandiri', 'Aktif mengerjakan tugas besar mata kuliah, proyek pribadi, dan freelance — termasuk Kopi Rona, Grahita, MenuFlip, serta SemestaKos.', NULL, '', '{"en":{"title":"Web, Game Profile & Freelance Projects","organization":"Unjani & Independent Projects","description":"Actively delivered university coursework, personal products, and freelance builds — including Kopi Rona, Grahita, MenuFlip, and SemestaKos."},"id":{"title":"Proyek Web, Game Profile & Freelance","organization":"Unjani & Proyek Mandiri","description":"Aktif mengerjakan tugas besar mata kuliah, proyek pribadi, dan freelance — termasuk Kopi Rona, Grahita, MenuFlip, serta SemestaKos."}}', 1
  UNION ALL
  SELECT '2023', 'education', 'S1 Informatika (Semester 7)', 'Universitas Jenderal Achmad Yani (Unjani)', 'Melanjutkan studi S1 Informatika di Unjani setelah lulus SMK, dengan fokus pengembangan web, UI/UX, game, dan alur kerja berbantuan AI.', NULL, '', '{"en":{"title":"B.Sc. in Informatics (Semester 7)","organization":"Universitas Jenderal Achmad Yani (Unjani)","description":"Pursuing a bachelor''s degree in Informatics at Unjani after vocational high school, focusing on web development, UI/UX, games, and AI-assisted workflows."},"id":{"title":"S1 Informatika (Semester 7)","organization":"Universitas Jenderal Achmad Yani (Unjani)","description":"Melanjutkan studi S1 Informatika di Unjani setelah lulus SMK, dengan fokus pengembangan web, UI/UX, game, dan alur kerja berbantuan AI."}}', 2
  UNION ALL
  SELECT '2023', 'experience', 'PKL — UI & UX Designer', 'PT. Infinys', 'Menjalani PKL selama 4 bulan di tahun terakhir SMK dengan tanggung jawab mendesain ulang keseluruhan website perusahaan (CloudKilat).', NULL, 'https://www.figma.com/proto/bke7oz9nU7QsYvLGOjsgCC/CLoud-kilat?node-id=1320-7173&starting-point-node-id=1320%3A7173', '{"en":{"title":"Internship (PKL) — UI & UX Designer","organization":"PT. Infinys","description":"Completed a 4-month vocational high school internship responsible for redesigning the entire company website (CloudKilat)."},"id":{"title":"PKL — UI & UX Designer","organization":"PT. Infinys","description":"Menjalani PKL selama 4 bulan di tahun terakhir SMK dengan tanggung jawab mendesain ulang keseluruhan website perusahaan (CloudKilat)."}}', 3
  UNION ALL
  SELECT '2020', 'education', 'SMKN 1 Cimahi (Lulus 2023)', 'SMKN 1 Cimahi', 'Menempuh pendidikan selama 3 tahun hingga lulus pada 2023, sembari mengerjakan berbagai proyek dan prototype mandiri sebagai latihan.', NULL, '', '{"en":{"title":"SMKN 1 Cimahi (Class of 2023)","organization":"SMKN 1 Cimahi","description":"Completed 3 years of vocational high school education graduating in 2023, while building self-directed projects and UI prototypes for practice."},"id":{"title":"SMKN 1 Cimahi (Lulus 2023)","organization":"SMKN 1 Cimahi","description":"Menempuh pendidikan selama 3 tahun hingga lulus pada 2023, sembari mengerjakan berbagai proyek dan prototype mandiri sebagai latihan."}}', 4
) AS seed_timeline
WHERE NOT EXISTS (SELECT 1 FROM `timeline_items`);
