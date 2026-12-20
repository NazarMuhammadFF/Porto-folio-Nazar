CREATE TABLE `analytics_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_type` text NOT NULL,
	`path` text DEFAULT '/' NOT NULL,
	`target` text DEFAULT '' NOT NULL,
	`referrer` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_analytics_type_created` ON `analytics_events` (`event_type`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_analytics_target` ON `analytics_events` (`target`);--> statement-breakpoint
CREATE TABLE `messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`body` text NOT NULL,
	`is_read` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_messages_read_created` ON `messages` (`is_read`,`created_at`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`description` text NOT NULL,
	`year` text NOT NULL,
	`technologies_json` text DEFAULT '[]' NOT NULL,
	`repository_url` text DEFAULT '' NOT NULL,
	`live_demo_url` text DEFAULT '' NOT NULL,
	`cover_image_url` text,
	`visual` text DEFAULT 'interface' NOT NULL,
	`case_study_role` text DEFAULT '' NOT NULL,
	`case_study_challenge` text DEFAULT '' NOT NULL,
	`case_study_solution` text DEFAULT '' NOT NULL,
	`gallery_json` text DEFAULT '[]' NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'published' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_slug_unique` ON `projects` (`slug`);--> statement-breakpoint
CREATE INDEX `idx_projects_status_sort` ON `projects` (`status`,`sort_order`);--> statement-breakpoint
CREATE TABLE `site_profile` (
	`id` integer PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`full_name` text NOT NULL,
	`hero_greeting` text NOT NULL,
	`hero_headline` text NOT NULL,
	`hero_highlight` text NOT NULL,
	`hero_description` text NOT NULL,
	`about_text` text NOT NULL,
	`location_label` text NOT NULL,
	`statuses_json` text DEFAULT '[]' NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`whatsapp_url` text NOT NULL,
	`github_url` text NOT NULL,
	`linkedin_url` text NOT NULL,
	`cv_url` text NOT NULL,
	`avatar_url` text,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `skills` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`number` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`technologies_json` text DEFAULT '[]' NOT NULL,
	`accent` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tools` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`group_label` text NOT NULL,
	`items_json` text DEFAULT '[]' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
