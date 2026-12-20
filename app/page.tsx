import Link from "next/link";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { HeroSection } from "../components/sections/HeroSection";
import { SkillsSection } from "../components/sections/SkillsSection";
import { FeaturedProjectSection } from "../components/sections/FeaturedProjectSection";
import { ProjectsSection } from "../components/sections/ProjectsSection";
import { ProcessSection } from "../components/sections/ProcessSection";
import { ToolsSection } from "../components/sections/ToolsSection";
import { AboutSection } from "../components/sections/AboutSection";
import { ContactSection } from "../components/sections/ContactSection";
import { getPortfolioData } from "../lib/portfolio-repository";
import { isDraftPreviewActive } from "../lib/preview";
import { PageViewTracker } from "../components/analytics/PageViewTracker";

export const dynamic = "force-dynamic";

export default async function Home() {
  const includeDrafts = await isDraftPreviewActive();
  const data = await getPortfolioData({ includeDrafts });
  const featuredProject =
    data.projects.find((project) => project.featured) ?? data.projects[0];

  return (
    <>
      {!includeDrafts && <PageViewTracker path="/" />}
      {includeDrafts && (
        <div className="preview-draft-banner" role="status">
          <span>Mode Preview Draft aktif — hanya admin yang melihat konten draft.</span>
          <Link href="/admin/preview">Kelola Preview</Link>
        </div>
      )}
      <Navbar profile={data.profile} />
      <main>
        <HeroSection profile={data.profile} />
        <SkillsSection skills={data.skills} />
        <FeaturedProjectSection project={featuredProject} />
        <ProjectsSection projects={data.projects} />
        <ProcessSection />
        <ToolsSection toolGroups={data.toolGroups} />
        <AboutSection profile={data.profile} />
        <ContactSection profile={data.profile} />
      </main>
      <Footer profile={data.profile} />
    </>
  );
}
