"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { skills, profile } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

export function Capabilities() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    (_, contextSafe = (fn) => fn) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const section = root.current;
      if (!section) return;
      const animateRow = contextSafe((event: Event, x: number) => {
        const row = (event.target as HTMLElement).closest<HTMLElement>(
          "[data-skill-row]",
        );
        const related = (event as FocusEvent | PointerEvent).relatedTarget;
        if (!row || (related instanceof Element && row.contains(related)))
          return;
        gsap.to(row.querySelectorAll(".skill-title, .skill-items"), {
          x,
          duration: x ? 0.22 : 0.28,
          ease: "power2.out",
          overwrite: true,
        });
      });
      const enter = contextSafe((event: Event) => animateRow(event, 8));
      const leave = contextSafe((event: Event) => animateRow(event, 0));
      section.addEventListener("pointerover", enter);
      section.addEventListener("pointerout", leave);
      section.addEventListener("focusin", enter);
      section.addEventListener("focusout", leave);
      return () => {
        section.removeEventListener("pointerover", enter);
        section.removeEventListener("pointerout", leave);
        section.removeEventListener("focusin", enter);
        section.removeEventListener("focusout", leave);
      };
    },
    { scope: root },
  );

  return (
    <section
      id="capabilities"
      ref={root}
      className="section-light page-gutter py-24 md:py-36"
    >
      <div className="grid gap-12 md:grid-cols-[.8fr_1.2fr] md:gap-20">
        <Reveal>
          <p className="eyebrow !text-[#777]">04 / Capabilities</p>
          <h2 className="display section-title mt-7">
            The
            <br />
            right
            <br />
            <span className="text-[#FA5D29]">tools.</span>
          </h2>
          <p className="mt-8 max-w-sm text-sm leading-relaxed text-black/60">
            Technology is a means, not a headline. I choose the smallest set of
            tools that gets the experience right.
          </p>
        </Reveal>
        <div>
          {skills.map((skill, index) => (
            <Reveal key={skill.group} delay={index * 0.06}>
              <div
                className="skill-row grid grid-cols-[4.5rem_1fr] gap-5 border-t border-black/25 py-6 md:grid-cols-[8rem_1fr] md:py-8"
                data-skill-row
                tabIndex={0}
              >
                <span className="eyebrow !text-[#777]">0{index + 1}</span>
                <div>
                  <h3 className="skill-title display text-2xl md:text-4xl">
                    {skill.group}
                  </h3>
                  <p className="skill-items mt-3 text-sm leading-relaxed text-black/60 md:text-base">
                    {skill.items}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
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
          it <span className="text-[#FA5D29]">matter.</span>
        </h2>
      </Reveal>
      <div className="mt-10 flex flex-col justify-between gap-8 border-t border-white/20 py-6 md:mt-14 md:flex-row md:items-end">
        <div>
          <a
            ref={button}
            href={`mailto:${profile.email}`}
            className="contact-email group inline-flex min-h-12 items-center gap-3 border-b border-white/30 pb-2 text-lg transition-colors hover:border-[#FA5D29] hover:text-[#FA5D29] md:text-2xl"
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
          className="min-h-11 self-start font-mono text-[10px] uppercase tracking-widest text-white/50 transition-colors hover:text-[#FA5D29] md:self-auto"
        >
          Back to top ↑
        </a>
      </div>
      <footer className="flex flex-col justify-between gap-3 border-t border-white/10 py-5 font-mono text-[9px] uppercase tracking-widest text-white/35 sm:flex-row">
        <span>© 2026 Rusydi Ahmad Azwari</span>
        <span>Designed with intention / Built with care</span>
        <span>{profile.location}</span>
      </footer>
    </section>
  );
}
