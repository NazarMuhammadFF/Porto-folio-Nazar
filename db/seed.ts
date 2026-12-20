import { count } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "./schema";
import {
  defaultProjectSeeds,
  defaultSiteProfile,
  defaultSkillSeeds,
  defaultToolSeeds,
} from "./seed-data";

export type PortfolioDatabase = DrizzleD1Database<typeof schema>;

export async function seedPortfolioDatabase(db: PortfolioDatabase) {
  await db
    .insert(schema.siteProfile)
    .values({
      id: defaultSiteProfile.id,
      displayName: defaultSiteProfile.displayName,
      fullName: defaultSiteProfile.fullName,
      heroGreeting: defaultSiteProfile.heroGreeting,
      heroHeadline: defaultSiteProfile.heroHeadline,
      heroHighlight: defaultSiteProfile.heroHighlight,
      heroDescription: defaultSiteProfile.heroDescription,
      aboutText: defaultSiteProfile.aboutText,
      locationLabel: defaultSiteProfile.locationLabel,
      statusesJson: JSON.stringify(defaultSiteProfile.statuses),
      email: defaultSiteProfile.email,
      phone: defaultSiteProfile.phone,
      whatsappUrl: defaultSiteProfile.whatsappUrl,
      githubUrl: defaultSiteProfile.githubUrl,
      linkedinUrl: defaultSiteProfile.linkedinUrl,
      cvUrl: defaultSiteProfile.cvUrl,
      avatarUrl: defaultSiteProfile.avatarUrl,
    })
    .onConflictDoNothing({ target: schema.siteProfile.id });

  for (const project of defaultProjectSeeds) {
    await db
      .insert(schema.projects)
      .values(project)
      .onConflictDoNothing({ target: schema.projects.slug });
  }

  const [{ value: skillCount }] = await db
    .select({ value: count() })
    .from(schema.skills);
  if (skillCount === 0 && defaultSkillSeeds.length > 0) {
    await db.insert(schema.skills).values(defaultSkillSeeds);
  }

  const [{ value: toolCount }] = await db
    .select({ value: count() })
    .from(schema.tools);
  if (toolCount === 0 && defaultToolSeeds.length > 0) {
    await db.insert(schema.tools).values(defaultToolSeeds);
  }
}
