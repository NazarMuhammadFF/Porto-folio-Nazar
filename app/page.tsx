import type { ReactNode } from "react";
import Link from "next/link";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { HeroSection } from "../components/sections/HeroSection";
import { SkillsSection } from "../components/sections/SkillsSection";
import { FeaturedProjectSection } from "../components/sections/FeaturedProjectSection";
import { ProjectsSection } from "../components/sections/ProjectsSection";
import { ProcessSection } from "../components/sections/ProcessSection";
import { AboutSection } from "../components/sections/AboutSection";
import { ContactSection } from "../components/sections/ContactSection";
import { sanitizeSectionOrder } from "../lib/admin-validation";
import { buildSectionNumbers } from "../lib/section-numbering";
import { getDictionary } from "../lib/i18n";
import { getRequestLocale } from "../lib/locale-server";
import { getPortfolioData } from "../lib/portfolio-repository";
import { isDraftPreviewActive } from "../lib/preview";
import { PageViewTracker } from "../components/analytics/PageViewTracker";
import type { HomeSectionId } from "../types/portfolio";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [includeDrafts, locale] = await Promise.all([
    isDraftPreviewActive(),
    getRequestLocale(),
  ]);
  const t = getDictionary(locale);
  const data = await getPortfolioData({ includeDrafts });
  const featuredProject =
    data.projects.find((project) => project.featured) ?? data.projects[0];
  const sectionOrder = sanitizeSectionOrder(data.profile.sectionOrder);
  const sectionNumbers = buildSectionNumbers(sectionOrder, {
    hidden: featuredProject ? [] : ["featured"],
  });

  const sections: Record<HomeSectionId, ReactNode> = {
    skills: (
      <SkillsSection
        key="skills"
        skills={data.skills}
        toolGroups={data.toolGroups}
        sectionNumber={sectionNumbers.skills}
      />
    ),
    featured: featuredProject ? (
      <FeaturedProjectSection
        key="featured"
        project={featuredProject}
        sectionNumber={sectionNumbers.featured}
      />
    ) : null,
    projects: (
      <ProjectsSection
        key="projects"
        projects={data.projects}
        sectionNumber={sectionNumbers.projects}
      />
    ),
    process: (
      <ProcessSection key="process" sectionNumber={sectionNumbers.process} />
    ),
    about: (
      <AboutSection
        key="about"
        profile={data.profile}
        projects={data.projects}
        timelineItems={data.timelineItems}
        sectionNumber={sectionNumbers.about}
      />
    ),
    contact: (
      <ContactSection
        key="contact"
        profile={data.profile}
        sectionNumber={sectionNumbers.contact}
      />
    ),
  };

  return (
    <>
      {!includeDrafts && <PageViewTracker path="/" />}
      {includeDrafts && (
        <div className="preview-draft-banner" role="status">
          <span>{t.common.draftBanner}</span>
          <Link href="/admin/preview">{t.common.managePreview}</Link>
        </div>
      )}
      <Navbar profile={data.profile} />
      <main>
        <HeroSection profile={data.profile} />
        {sectionOrder.map((sectionId) => sections[sectionId])}
      </main>
      <Footer profile={data.profile} />
    </>
  );
}
