import { SiteHeader } from "@/components/SiteHeader";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Work } from "@/components/Work";
import { Playground } from "@/components/Playground";
import { Capabilities, Contact } from "@/components/Closing";

export default function Home() {
  return (
    <div className="site-shell">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[#FA5D29] focus:p-3 focus:text-black"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <About />
        <Work />
        <Playground />
        <Capabilities />
        <Contact />
      </main>
    </div>
  );
}
