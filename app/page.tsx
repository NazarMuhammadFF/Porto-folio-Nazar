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

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getPortfolioData({ includeDrafts: false });
  const featuredProject =
    data.projects.find((project) => project.featured) ?? data.projects[0];

  return (
    <>
      <Navbar />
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
      <Footer />
    </>
  );
}
