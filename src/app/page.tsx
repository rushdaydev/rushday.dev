import { SiteHeader } from "@/components/SiteHeader";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Work } from "@/components/work/Work";
import { Playground } from "@/components/Playground";
import { Contact } from "@/components/Closing";
import { Skills } from "@/components/Skills";
import { getPublicSiteContent } from "@/lib/content-repository";

export default async function Home() {
  const { settings, projects, skills } = await getPublicSiteContent();

  return (
    <div className="site-shell">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:p-3 focus:text-ink"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero profile={settings.profile} hero={settings.hero} />
        <About profile={settings.profile} about={settings.about} />
        <Work projects={projects} workIntro={settings.workIntro} />
        <Playground />
        <Skills skills={skills} skillsIntro={settings.skillsIntro} />
        <Contact profile={settings.profile} contact={settings.contact} />
      </main>
    </div>
  );
}
