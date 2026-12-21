-- Idempotent initial seed for nazar-portfolio Cloudflare D1
-- Derived from data/portfolio.ts and Nazar's real experience/projects.

INSERT OR IGNORE INTO `site_profile` (
  `id`, `display_name`, `full_name`, `hero_greeting`, `hero_headline`,
  `hero_highlight`, `hero_description`, `about_text`, `location_label`,
  `statuses_json`, `email`, `phone`, `whatsapp_url`, `github_url`,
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
  `repository_url`, `live_demo_url`, `cover_image_url`, `visual`,
  `case_study_role`, `case_study_challenge`, `case_study_solution`,
  `project_context`, `partner_name`, `partner_url`,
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
    NULL,
    'interface',
    'Fullstack & UI/UX (Tim KP)',
    'Proses absensi dan manajemen data karyawan masih membutuhkan alur digital terpadu yang mudah dipakai untuk operasional harian.',
    'Membangun aplikasi web operasional terintegrasi dari modul absensi hingga pengelolaan data seluruh karyawan selama KP 2 bulan.',
    'internship',
    'PT. Ranata Air Network',
    '',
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
    NULL,
    'network',
    'Solo Developer',
    'Pengelolaan data unit, kamar, dan administrasi kos sering tersebar dan memakan waktu jika dilakukan manual.',
    'Merancang aplikasi SaaS manajemen kos terintegrasi bot otomatisasi agar pencatatan dan alur kerja lebih ringkas.',
    'independent',
    '',
    '',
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
    NULL,
    'interface',
    'Solo Developer',
    'Restoran dan kafe membutuhkan menu digital yang tetap nyaman dibuka layaknya buku menu fisik tanpa ribet.',
    'Mengembangkan platform SaaS menu digital berbasis flipbook PDF yang responsif dan sedang terus disempurnakan.',
    'independent',
    '',
    '',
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
    NULL,
    'terrain',
    'Web Developer & Visual Designer',
    'Menyajikan konsep game bernuansa surealis ke dalam pengalaman web profil yang terasa hidup dan bercerita.',
    'Membangun web storybook interaktif berbasis komposisi bentuk geometris dan organik untuk tugas besar mata kuliah.',
    'collaboration',
    'Tugas Besar Unjani',
    '',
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
    NULL,
    'interface',
    'Frontend Developer & Designer',
    'Menghadirkan identitas coffee shop yang ramah untuk bekerja dan bersantai secara digital dan responsif.',
    'Merancang serta membangun halaman web profil Kopi Rona lengkap dengan sorotan menu, suasana, dan navigasi ringan.',
    'independent',
    '',
    '',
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
    NULL,
    'wireframe',
    'UI/UX Designer Intern',
    'Tampilan website lama perlu diperbarui menyeluruh agar informasi layanan cloud lebih mudah dipahami dan konsisten.',
    'Mendesain ulang keseluruhan struktur halaman, komponen UI, dan prototype interaktif di Figma selama PKL 4 bulan.',
    'internship',
    'PT. Infinys',
    '',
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
    NULL,
    'wireframe',
    'UI Designer',
    'Melatih detail visual, tata letak tombol, dan interaksi prototipe bertema perangkat klasik di Figma.',
    'Membuat prototype konsol game retro interaktif lengkap sebagai proyek latihan mandiri di masa SMK.',
    'independent',
    '',
    '',
    '[]',
    0,
    'published',
    6
  );

INSERT INTO `skills` (`number`, `title`, `description`, `technologies_json`, `accent`, `sort_order`)
SELECT * FROM (
  SELECT '01' AS number, 'Game Development' AS title, 'Designing gameplay mechanics, systems, interfaces, and player-focused experiences.' AS description, '["Unity","Godot","C#","GDScript"]' AS technologies_json, 'game' AS accent, 0 AS sort_order
  UNION ALL
  SELECT '02', 'UI/UX Design', 'Creating user flows, wireframes, prototypes, and consistent interface systems.', '["Figma","Framer","Canva","Jira"]', 'design', 1
  UNION ALL
  SELECT '03', 'AI Development', 'Using modern AI tools and integrations to accelerate application development and creative workflows.', '["ChatGPT","Claude","Gemini","AI API","Prompt Engineering"]', 'ai', 2
  UNION ALL
  SELECT '04', 'Frontend Development', 'Building responsive and interactive interfaces using modern web technologies.', '["React","Next.js","TypeScript","Tailwind CSS"]', 'frontend', 3
) AS seed_skills
WHERE NOT EXISTS (SELECT 1 FROM `skills`);

INSERT INTO `tools` (`group_label`, `items_json`, `sort_order`)
SELECT * FROM (
  SELECT 'Game Development' AS group_label, '["Unity","Godot","C#","GDScript"]' AS items_json, 0 AS sort_order
  UNION ALL
  SELECT 'Design', '["Figma","Canva","Framer","Stitch"]', 1
  UNION ALL
  SELECT 'Frontend', '["React","Next.js","TypeScript","Tailwind CSS","shadcn/ui"]', 2
  UNION ALL
  SELECT 'Platform', '["Firebase","Supabase","GitHub","Vercel"]', 3
  UNION ALL
  SELECT 'AI Tools', '["ChatGPT","Claude","Gemini","DeepSeek","Qwen","v0","Lovable"]', 4
) AS seed_tools
WHERE NOT EXISTS (SELECT 1 FROM `tools`);

INSERT INTO `timeline_items` (`year`, `kind`, `title`, `organization`, `description`, `preview_image_url`, `link_url`, `sort_order`)
SELECT * FROM (
  SELECT '2026' AS year, 'experience' AS kind, 'Kerja Praktik (KP) — Sistem Operasional & HR' AS title, 'PT. Ranata Air Network' AS organization, 'Menjalani KP selama 2 bulan di semester 6 bersama rekan untuk membangun sistem operasional perusahaan, mulai dari absensi hingga manajemen seluruh karyawan.' AS description, NULL AS preview_image_url, 'https://ranata-hr-demo.vercel.app/login' AS link_url, 0 AS sort_order
  UNION ALL
  SELECT '2025', 'achievement', 'Proyek Web, Game Profile & Freelance', 'Unjani & Proyek Mandiri', 'Aktif mengerjakan tugas besar mata kuliah, proyek pribadi, dan freelance — termasuk Kopi Rona, Grahita, MenuFlip, serta SemestaKos.', NULL, '', 1
  UNION ALL
  SELECT '2023', 'education', 'S1 Informatika (Semester 7)', 'Universitas Jenderal Achmad Yani (Unjani)', 'Melanjutkan studi S1 Informatika di Unjani setelah lulus SMK, dengan fokus pengembangan web, UI/UX, game, dan alur kerja berbantuan AI.', NULL, '', 2
  UNION ALL
  SELECT '2023', 'experience', 'PKL — UI & UX Designer', 'PT. Infinys', 'Menjalani PKL selama 4 bulan di tahun terakhir SMK dengan tanggung jawab mendesain ulang keseluruhan website perusahaan (CloudKilat).', NULL, 'https://www.figma.com/proto/bke7oz9nU7QsYvLGOjsgCC/CLoud-kilat?node-id=1320-7173&starting-point-node-id=1320%3A7173', 3
  UNION ALL
  SELECT '2020', 'education', 'SMKN 1 Cimahi (Lulus 2023)', 'SMKN 1 Cimahi', 'Menempuh pendidikan selama 3 tahun hingga lulus pada 2023, sembari mengerjakan berbagai proyek dan prototype mandiri sebagai latihan.', NULL, '', 4
) AS seed_timeline
WHERE NOT EXISTS (SELECT 1 FROM `timeline_items`);
