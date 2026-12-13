"use client";

import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { skills, profile } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

export function Capabilities() {
  const root = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const setActive = (id: string | null) => {
    activeIdRef.current = id;
    setActiveId(id);
  };

  useGSAP(
    (_, contextSafe = (fn) => fn) => {
      const section = root.current;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      );
      if (!section) return;

      const media = gsap.matchMedia();
      if (!reduceMotion.matches) {
        media.add("(min-width: 768px)", () => {
          const heading = section.querySelector<HTMLElement>(".skills-heading");
          const rows = gsap.utils.toArray<HTMLElement>("[data-skill-row]");
          const dividers = gsap.utils.toArray<HTMLElement>(".skill-divider");

          if (heading) {
            gsap.from(heading, {
              y: 18,
              autoAlpha: 0,
              duration: 0.55,
              ease: "power2.out",
              scrollTrigger: { trigger: section, start: "top 78%", once: true },
            });
          }

          gsap.set(dividers, { scaleX: 0, transformOrigin: "left center" });
          const entrance = gsap.timeline({
            scrollTrigger: { trigger: section, start: "top 72%", once: true },
          });
          entrance
            .to(dividers, {
              scaleX: 1,
              duration: 0.5,
              stagger: 0.11,
              ease: "power2.out",
            })
            .from(
              rows,
              {
                y: 14,
                autoAlpha: 0,
                duration: 0.55,
                stagger: 0.11,
                ease: "power2.out",
              },
              "-=0.38",
            );

          return () => entrance.scrollTrigger?.kill();
        });
      }

      const list = section.querySelector<HTMLElement>(".skills-list");
      if (!list) return () => media.revert();

      const setRowState = contextSafe((row: HTMLElement, active: boolean) => {
        gsap.to(row.querySelectorAll(".skill-name, .skill-summary"), {
          x: active ? 8 : 0,
          duration: 0.25,
          ease: "power2.out",
          overwrite: true,
        });
        gsap.to(row.querySelector(".skill-name"), {
          color: active ? "#FA5D29" : "#222222",
          duration: 0.22,
          ease: "power2.out",
          overwrite: true,
        });
        gsap.to(row.querySelector(".skill-summary"), {
          autoAlpha: active ? 1 : 0,
          y: active ? 0 : 5,
          duration: 0.24,
          ease: "power2.out",
          overwrite: true,
        });
      });
      const rowFromEvent = (event: Event) =>
        (event.target as HTMLElement).closest<HTMLElement>("[data-skill-row]");
      const hoverIn = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        if (!row) return;
        const isMouse = event.type === "pointerover";
        if (isMouse && (event as PointerEvent).pointerType !== "mouse") return;
        const related = (event as PointerEvent | FocusEvent).relatedTarget;
        if (related instanceof Node && row.contains(related)) return;
        const id = row.dataset.skillId;
        if (isMouse && id) setActive(id);
        setRowState(row, true);
      });
      const hoverOut = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        if (!row) return;
        const isMouse = event.type === "pointerout";
        if (isMouse && (event as PointerEvent).pointerType !== "mouse") return;
        const related = (event as PointerEvent | FocusEvent).relatedTarget;
        if (related instanceof Node && row.contains(related)) return;
        const relatedRow =
          related instanceof Element
            ? related.closest<HTMLElement>("[data-skill-row]")
            : null;
        if (
          isMouse &&
          row.dataset.skillId &&
          row.dataset.skillId !== relatedRow?.dataset.skillId
        ) {
          if (activeIdRef.current === row.dataset.skillId) setActive(null);
        }
        setRowState(row, row.dataset.skillId === activeIdRef.current);
      });
      const toggle = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        const id = row?.dataset.skillId;
        if (!row || !id) return;
        const next = activeIdRef.current === id ? null : id;
        setActive(next);
        setRowState(row, next === id);
      });

      list.addEventListener("pointerover", hoverIn);
      list.addEventListener("pointerout", hoverOut);
      list.addEventListener("click", toggle);
      list.addEventListener("focusin", hoverIn);
      list.addEventListener("focusout", hoverOut);
      return () => {
        list.removeEventListener("pointerover", hoverIn);
        list.removeEventListener("pointerout", hoverOut);
        list.removeEventListener("click", toggle);
        list.removeEventListener("focusin", hoverIn);
        list.removeEventListener("focusout", hoverOut);
        media.revert();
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
      <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16 lg:gap-20">
        <Reveal className="skills-heading">
          <p className="eyebrow !text-[#777]">04 / Capabilities</p>
          <h2 className="display section-title mt-7">
            The
            <br />
            right
            <br />
            <span className="text-[#FA5D29]">tools.</span>
          </h2>
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-black/60 md:mt-8">
            Technology is a means, not a headline. I choose a focused set of
            tools to make thoughtful digital work.
          </p>
        </Reveal>
        <div className="skills-list" aria-label="Skills and tools">
          {skills.map((skill) => (
            <button
              key={skill.id}
              type="button"
              className="skill-row group relative grid min-h-20 w-full grid-cols-[2.75rem_minmax(0,1fr)_1.25rem] items-start gap-3 border-0 bg-transparent py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA5D29] md:min-h-24 md:grid-cols-[4rem_minmax(0,1fr)_1.5rem] md:gap-5 md:py-6"
              data-skill-row
              data-skill-id={skill.id}
              aria-expanded={activeId === skill.id}
            >
              <span
                className="skill-divider absolute inset-x-0 top-0 border-t border-black/25"
                aria-hidden="true"
              />
              <span className="skill-number eyebrow pt-1 !text-[#777]">
                {skill.number}
              </span>
              <span className="min-w-0">
                <span className="skill-name display block text-2xl leading-tight text-[#222] md:text-3xl lg:text-4xl">
                  {skill.group}
                </span>
                <span className="skill-items mt-2 block text-sm leading-relaxed text-black/60 md:text-base">
                  {skill.items}
                </span>
                <span
                  className="skill-summary mt-2 block max-w-xl text-sm leading-relaxed text-black/55"
                  aria-hidden={activeId !== skill.id}
                >
                  {skill.summary}
                </span>
              </span>
              <span
                className="skill-indicator mt-1 font-mono text-lg leading-none text-[#777] transition-colors"
                aria-hidden="true"
              >
                {activeId === skill.id ? "−" : "+"}
              </span>
            </button>
          ))}
          <span
            className="skill-divider block border-t border-black/25"
            aria-hidden="true"
          />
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
