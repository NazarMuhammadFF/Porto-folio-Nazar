import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable(
  "projects",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    description: text("description").notNull(),
    year: text("year").notNull(),
    technologiesJson: text("technologies_json").notNull().default("[]"),
    repositoryUrl: text("repository_url").notNull().default(""),
    liveDemoUrl: text("live_demo_url").notNull().default(""),
    coverImageUrl: text("cover_image_url"),
    posterOffsetSeconds: integer("poster_offset_seconds"),
    visual: text("visual").notNull().default("interface"),
    developmentStage: text("development_stage").notNull().default("completed"),
    caseStudyRole: text("case_study_role").notNull().default(""),
    caseStudyChallenge: text("case_study_challenge").notNull().default(""),
    caseStudySolution: text("case_study_solution").notNull().default(""),
    projectContext: text("project_context").notNull().default(""),
    partnerName: text("partner_name").notNull().default(""),
    partnerUrl: text("partner_url").notNull().default(""),
    translationsJson: text("translations_json"),
    galleryJson: text("gallery_json").notNull().default("[]"),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    status: text("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_projects_status_sort").on(table.status, table.sortOrder),
  ],
);

export const siteProfile = sqliteTable("site_profile", {
  id: integer("id").primaryKey(),
  displayName: text("display_name").notNull(),
  fullName: text("full_name").notNull(),
  heroGreeting: text("hero_greeting").notNull(),
  heroHeadline: text("hero_headline").notNull(),
  heroHighlight: text("hero_highlight").notNull(),
  heroDescription: text("hero_description").notNull(),
  aboutText: text("about_text").notNull(),
  locationLabel: text("location_label").notNull(),
  statusesJson: text("statuses_json").notNull().default("[]"),
  sectionOrderJson: text("section_order_json").notNull().default("[]"),
  translationsJson: text("translations_json"),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  whatsappUrl: text("whatsapp_url").notNull(),
  githubUrl: text("github_url").notNull(),
  linkedinUrl: text("linkedin_url").notNull(),
  cvUrl: text("cv_url").notNull(),
  avatarUrl: text("avatar_url"),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const skills = sqliteTable("skills", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  number: text("number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  technologiesJson: text("technologies_json").notNull().default("[]"),
  accent: text("accent").notNull(),
  translationsJson: text("translations_json"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const tools = sqliteTable("tools", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  groupLabel: text("group_label").notNull(),
  itemsJson: text("items_json").notNull().default("[]"),
  translationsJson: text("translations_json"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const messages = sqliteTable(
  "messages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    body: text("body").notNull(),
    isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_messages_read_created").on(table.isRead, table.createdAt)],
);

export const analyticsEvents = sqliteTable(
  "analytics_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    eventType: text("event_type").notNull(),
    path: text("path").notNull().default("/"),
    target: text("target").notNull().default(""),
    referrer: text("referrer").notNull().default(""),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_analytics_type_created").on(table.eventType, table.createdAt),
    index("idx_analytics_target").on(table.target),
  ],
);

export const timelineItems = sqliteTable(
  "timeline_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    year: text("year").notNull(),
    kind: text("kind").notNull().default("achievement"),
    title: text("title").notNull(),
    organization: text("organization").notNull().default(""),
    description: text("description").notNull().default(""),
    previewImageUrl: text("preview_image_url"),
    linkUrl: text("link_url").notNull().default(""),
    translationsJson: text("translations_json"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_timeline_year_sort").on(table.year, table.sortOrder),
  ],
);

export const adminSettings = sqliteTable("admin_settings", {
  id: integer("id").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  resetEmail: text("reset_email"),
  resendFromEmail: text("resend_from_email"),
  resendAppUrl: text("resend_app_url"),
  resendApiKeyEnc: text("resend_api_key_enc"),
  resendApiKeyHint: text("resend_api_key_hint"),
  emailResetEnabled: integer("email_reset_enabled").default(1),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const adminPasswordResets = sqliteTable(
  "admin_password_resets",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: integer("expires_at").notNull(),
    usedAt: integer("used_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("idx_admin_password_resets_created_at").on(table.createdAt)],
);

export type ProjectRow = typeof projects.$inferSelect;
export type SiteProfileRow = typeof siteProfile.$inferSelect;
export type SkillRow = typeof skills.$inferSelect;
export type ToolRow = typeof tools.$inferSelect;
export type MessageRow = typeof messages.$inferSelect;
export type AnalyticsEventRow = typeof analyticsEvents.$inferSelect;
export type TimelineItemRow = typeof timelineItems.$inferSelect;
export type AdminSettingsRow = typeof adminSettings.$inferSelect;
export type AdminPasswordResetRow = typeof adminPasswordResets.$inferSelect;
