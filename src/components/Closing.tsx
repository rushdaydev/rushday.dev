"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { profile } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLAnchorElement>(null);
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
        <p className="eyebrow">05 / Have something in mind?</p>
        <h2 className="display mt-8 text-[clamp(3.5rem,12vw,11rem)]">
          Let’s make
          <br />
          it <span className="text-accent">matter.</span>
        </h2>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
          Have a website, application, or motion project in mind? Email me
          about it, even if the idea is still taking shape.
        </p>
      </Reveal>
      <div className="mt-10 flex flex-col justify-between gap-8 border-t border-white/20 py-6 md:mt-14 md:flex-row md:items-end">
        <div>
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
          <div className="mt-5 flex gap-6 font-mono text-[10px] uppercase tracking-widest text-white/50">
            <a
              className="min-h-11 inline-flex items-center hover:text-white"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              className="min-h-11 inline-flex items-center hover:text-white"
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
        <span>© 2026 Rusydi Ahmad Azwari</span>
        <span>Designed with intention / Built with care</span>
        <span>{profile.location}</span>
      </footer>
    </section>
  );
}
