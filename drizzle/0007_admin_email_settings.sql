ALTER TABLE `admin_settings` ADD `reset_email` text;
--> statement-breakpoint
ALTER TABLE `admin_settings` ADD `resend_from_email` text;
--> statement-breakpoint
ALTER TABLE `admin_settings` ADD `resend_app_url` text;
--> statement-breakpoint
ALTER TABLE `admin_settings` ADD `resend_api_key_enc` text;
--> statement-breakpoint
ALTER TABLE `admin_settings` ADD `resend_api_key_hint` text;
--> statement-breakpoint
ALTER TABLE `admin_settings` ADD `email_reset_enabled` integer DEFAULT 1;
