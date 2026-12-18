import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { defaultSiteSettings } from "@/lib/content";
import type { SiteAboutSettings, SiteProfileSettings } from "@/lib/content.type";
import { assetUrl } from "@/lib/assets";
import { Reveal } from "@/components/Reveal";

type AboutProps = {
  profile?: SiteProfileSettings;
  about?: SiteAboutSettings;
};

function resolveAvatarSrc(avatarRef: string): string {
  const trimmed = avatarRef.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return assetUrl(trimmed || "media/avatar.a61dd48cdb14.jpg", "/media/avatar.jpg");
}

export function About({
  profile = defaultSiteSettings.profile,
  about = defaultSiteSettings.about,
}: AboutProps) {
  const avatarSrc = resolveAvatarSrc(about.avatarUrl);

  return (
    <section id="about" className="section-light page-gutter py-24 md:py-40">
      <div className="grid gap-12 md:grid-cols-[.85fr_1.15fr] md:gap-20">
        <div className="about-portrait-grid">
          <Reveal>
            <p className="eyebrow">{about.eyebrow}</p>
            <h2 className="display section-title mt-8">
              {about.headingLine1}
              <br />
              {about.headingLine2}
              <br />
              <span className="text-accent-ink">{about.headingAccent}</span>
            </h2>
          </Reveal>
          <Reveal className="about-portrait-wrap" delay={0.08} clip>
            <Image
              src={avatarSrc}
              alt={`Portrait of ${profile.name}`}
              fill
              sizes="(max-width: 767px) 72vw, 28vw"
              className="about-portrait-image"
            />
            <span className="about-portrait-label">{about.portraitLabel}</span>
          </Reveal>
        </div>
        <Reveal
          className="flex flex-col justify-between gap-12 md:pt-24"
          delay={0.12}
        >
          <div>
            <p className="about-lead max-w-2xl text-xl leading-relaxed md:text-3xl md:leading-[1.35]">
              {about.lead}
            </p>
            {about.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="mt-6 max-w-xl text-base leading-relaxed text-ink/60"
              >
                {paragraph}
              </p>
            ))}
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
