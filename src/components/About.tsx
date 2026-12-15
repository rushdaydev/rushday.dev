import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/lib/content";
import { assetUrl } from "@/lib/assets";
import { Reveal } from "@/components/Reveal";

export function About() {
  return (
    <section id="about" className="section-light page-gutter py-24 md:py-40">
      <div className="grid gap-12 md:grid-cols-[.85fr_1.15fr] md:gap-20">
        <div className="about-portrait-grid">
          <Reveal>
            <p className="eyebrow">01 / A little about me</p>
            <h2 className="display section-title mt-8">
              Design
              <br />
              meets
              <br />
              <span className="text-accent-ink">delivery.</span>
            </h2>
          </Reveal>
          <Reveal className="about-portrait-wrap" delay={0.08} clip>
            <Image
              src={assetUrl(
                "media/avatar.a61dd48cdb14.jpg",
                "/media/avatar.jpg",
              )}
              alt="Portrait of Rusydi Ahmad Azwari"
              fill
              sizes="(max-width: 767px) 72vw, 28vw"
              className="about-portrait-image"
            />
            <span className="about-portrait-label">
              RUSYDI AHMAD AZWARI / BOGOR, ID
            </span>
          </Reveal>
        </div>
        <Reveal
          className="flex flex-col justify-between gap-12 md:pt-24"
          delay={0.12}
        >
          <div>
            <p className="about-lead max-w-2xl text-xl leading-relaxed md:text-3xl md:leading-[1.35]">
              I’m Rusydi, A developer who cares about how digital things work{" "}
              <em className="font-serif">and</em> how they make people feel.
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/60">
              My work spans web development, interface design, and code-driven
              visuals. I can take a project from an early idea or visual
              reference through to a working digital experience.
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/60">
              I focus on clear layouts, useful interactions, and the systems
              that make each experience work. Before moving into development, I
              worked in telecom infrastructure, where I learned to solve
              problems under SLA deadlines during long afternoon-to-night
              shifts. That experience still shapes how I approach development:
              investigate the issue, understand the constraints, and build a
              reliable solution..
            </p>
          </div>
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex min-h-12 items-center gap-3 self-start text-ink border-b border-ink/30 pb-2 font-mono text-xs uppercase tracking-widest transition-colors hover:border-accent-ink hover:text-accent-ink"
          >
            Get in touch <ArrowUpRight size={16} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
