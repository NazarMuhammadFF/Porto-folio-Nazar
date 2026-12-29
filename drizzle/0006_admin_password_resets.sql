CREATE TABLE IF NOT EXISTS `admin_password_resets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` integer NOT NULL,
	`used_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `admin_password_resets_token_hash_unique` ON `admin_password_resets` (`token_hash`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_admin_password_resets_created_at` ON `admin_password_resets` (`created_at`);
