-- Idempotent initial seed for nazar-portfolio Cloudflare D1
-- Derived from data/portfolio.ts and current hero/about/contact copy.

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
  'Mahasiswa Informatika yang memadukan game development, UI/UX design, AI-assisted workflows, dan frontend development untuk membangun produk digital yang interaktif dan fungsional.',
  'Saya adalah mahasiswa Informatika yang senang mengubah ide menjadi produk interaktif melalui game development, desain visual, frontend technology, dan workflow berbantuan AI. Saya terus mempelajari teknologi baru dan menerapkannya melalui proyek nyata.',
  'Indonesia / GMT+7',
  '["Informatics Student","Based in Indonesia","Open for Internship","Open for Freelance","Open for Collaboration"]',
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
    'farm-beware',
    'Farm Beware',
    'Game',
    'A systems-driven farming game prototype where planning and survival share the same field.',
    '2026',
    '["Game Design","JavaScript","Canvas"]',
    '',
    '',
    NULL,
    'terrain',
    '',
    '',
    '',
    'independent',
    '',
    '',
    '[]',
    1,
    'published',
    0
  ),
  (
    'ranata-hr-experience',
    'Ranata HR Experience',
    'UI/UX',
    'A clearer operational experience for attendance, employee records, and everyday HR workflows.',
    '2026',
    '["Figma","UX Research","Design System"]',
    '',
    '',
    NULL,
    'wireframe',
    '',
    '',
    '',
    'internship',
    'Ranata',
    '',
    '[]',
    0,
    'published',
    1
  ),
  (
    'context-workbench',
    'Context Workbench',
    'AI',
    'An AI-assisted application concept for turning scattered context into actionable product work.',
    '2026',
    '["AI API","Prompt Design","TypeScript"]',
    '',
    '',
    NULL,
    'network',
    '',
    '',
    '',
    'collaboration',
    'Tim Kolaborasi',
    '',
    '[]',
    0,
    'published',
    2
  ),
  (
    'interactive-portfolio',
    'Interactive Portfolio',
    'Frontend',
    'A responsive personal website built as an editorial record of projects, decisions, and growth.',
    '2026',
    '["Next.js","React","Motion"]',
    '',
    '',
    NULL,
    'interface',
    '',
    '',
    '',
    'independent',
    '',
    '',
    '[]',
    0,
    'published',
    3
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
  SELECT '2026' AS year, 'experience' AS kind, 'UI/UX & Product Design Intern' AS title, 'Ranata' AS organization, 'Merancang alur kerja HR, sistem komponen Figma, dan prototipe interaktif untuk kebutuhan operasional.' AS description, NULL AS preview_image_url, '' AS link_url, 0 AS sort_order
  UNION ALL
  SELECT '2025', 'achievement', 'Proyek Game & Aplikasi Interaktif (Contoh)', 'Kegiatan Kampus / Tim', 'Mengembangkan purwarupa game dan aplikasi berbasis web dengan fokus pengalaman pengguna.', NULL, '', 1
  UNION ALL
  SELECT '2025', 'certification', 'Sertifikasi AI & Frontend Development (Contoh)', 'Platform Belajar', 'Menyelesaikan pembelajaran React, TypeScript, dan integrasi AI API untuk produk digital.', NULL, '', 2
  UNION ALL
  SELECT '2024', 'education', 'Mahasiswa S1 Informatika', 'Perguruan Tinggi', 'Memulai perjalanan rekayasa perangkat lunak, game development, desain antarmuka, dan teknologi web.', NULL, '', 3
) AS seed_timeline
WHERE NOT EXISTS (SELECT 1 FROM `timeline_items`);
