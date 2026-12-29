ALTER TABLE `projects` ADD `development_stage` text DEFAULT 'completed' NOT NULL;
--> statement-breakpoint
ALTER TABLE `projects` ADD `poster_offset_seconds` integer;
