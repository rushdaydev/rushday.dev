"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { defaultSiteSettings } from "@/lib/content";
import type { SiteContactSettings, SiteProfileSettings } from "@/lib/content.type";
import { Reveal } from "@/components/Reveal";

type ContactProps = {
  profile?: SiteProfileSettings;
  contact?: SiteContactSettings;
};

export function Contact({
  profile = defaultSiteSettings.profile,
  contact = defaultSiteSettings.contact,
}: ContactProps) {
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLAnchorElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  useGSAP(
    (_, contextSafe = (fn) => fn) => {
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        !button.current
      )
        return;
      const el = button.current;
      const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
      const move = contextSafe((event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        x((event.clientX - rect.left - rect.width / 2) * 0.16);
        y((event.clientY - rect.top - rect.height / 2) * 0.16);
      });
      const reset = contextSafe(() => {
        x(0);
        y(0);
      });
      el.addEventListener("pointermove", move, { passive: true });
      el.addEventListener("pointerleave", reset);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", reset);
      };
    },
    { scope: root },
  );

  return (
    <section
      id="contact"
      ref={root}
      className="page-gutter section-dark contact-section pb-8 pt-24 md:pt-36"
    >
      <Reveal>
        <p className="eyebrow">{contact.eyebrow}</p>
        <h2 className="display mt-8 text-[clamp(3.5rem,12vw,11rem)]">
          Let’s make
          <br />
          it <span className="text-accent">matter.</span>
        </h2>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
          {contact.description}
        </p>
      </Reveal>
      <div className="mt-10 flex flex-col justify-between gap-8 border-t border-white/20 py-6 md:mt-14 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              ref={button}
              href={`mailto:${profile.email}`}
              className="contact-email group inline-flex min-h-12 items-center gap-3 border-b border-white/30 pb-2 text-lg transition-colors hover:border-accent hover:text-accent md:text-2xl"
            >
              {profile.email}
              <ArrowUpRight
                size={20}
                className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-white/20 px-3.5 font-mono text-[10px] uppercase tracking-widest text-white/80 transition-colors hover:border-accent hover:text-accent"
            >
              {copied ? (
                <Check size={14} className="text-accent" aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )}
              <span>{copied ? "Copied" : "Copy email"}</span>
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? "Email copied to clipboard" : ""}
            </span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-6 font-mono text-[10px] uppercase tracking-widest text-white/50">
            <a
              className="inline-flex min-h-11 items-center hover:text-white"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              className="inline-flex min-h-11 items-center hover:text-white"
              href={profile.fiverr}
              target="_blank"
              rel="noopener noreferrer"
            >
              Fiverr
            </a>
          </div>
        </div>
        <a
          href="#top"
          className="min-h-11 self-start font-mono text-[10px] uppercase tracking-widest text-white/50 transition-colors hover:text-accent md:self-auto"
        >
          Back to top ↑
        </a>
      </div>
      <footer className="flex flex-col justify-between gap-3 border-t border-white/10 py-5 font-mono text-[9px] uppercase tracking-widest text-white/50 sm:flex-row">
        <span>
          © {process.env.NEXT_PUBLIC_CURRENT_YEAR} {profile.name}
        </span>
        <span>{contact.footerNote}</span>
        <span>{profile.location}</span>
      </footer>
    </section>
  );
}
