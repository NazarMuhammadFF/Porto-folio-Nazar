-- Idempotent cover video URL update for existing D1 databases (local & remote).
-- Safe to run multiple times; only updates cover_image_url and updated_at for matching slugs.
-- Remote sync command (run manually after owner approval):
--   npx wrangler d1 execute porto-folio-db --remote --file=drizzle/update-project-video-covers.sql

UPDATE `projects`
SET `cover_image_url` = 'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-ranata-hr-v2.mp4',
    `updated_at` = CURRENT_TIMESTAMP
WHERE `slug` = 'ranata-hr';

UPDATE `projects`
SET `cover_image_url` = 'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-semestakos.mp4',
    `updated_at` = CURRENT_TIMESTAMP
WHERE `slug` = 'semestakos';

UPDATE `projects`
SET `cover_image_url` = 'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-menuflip.mp4',
    `updated_at` = CURRENT_TIMESTAMP
WHERE `slug` = 'menuflip';

UPDATE `projects`
SET `cover_image_url` = 'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-grahita.mp4',
    `updated_at` = CURRENT_TIMESTAMP
WHERE `slug` = 'grahita-the-burden-of-empathy';

UPDATE `projects`
SET `cover_image_url` = 'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-kopi-rona.mp4',
    `updated_at` = CURRENT_TIMESTAMP
WHERE `slug` = 'kopi-rona';

UPDATE `projects`
SET `cover_image_url` = 'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-cloudkilat.mp4',
    `updated_at` = CURRENT_TIMESTAMP
WHERE `slug` = 'cloudkilat-web-redesign';

UPDATE `projects`
SET `cover_image_url` = 'https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-retro-handheld.mp4',
    `updated_at` = CURRENT_TIMESTAMP
WHERE `slug` = 'retro-handheld-console-ui';
