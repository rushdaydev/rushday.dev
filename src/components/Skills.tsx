"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { skills } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

gsap.registerPlugin(ScrollTrigger);

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function SkillMark({ id }: { id: string }) {
  if (id === "develop") {
    return (
      <>
        <path d="M4 4h9v9H4zM19 4h9v9h-9zM4 19h9v9H4zM19 19h9v9h-9z" />
      </>
    );
  }

  if (id === "engineer") {
    return <path d="M3 11h26M3 16h18M3 21h22" />;
  }

  if (id === "animate") {
    return <path d="M3 16h18M17 11l5 5-5 5" />;
  }

  if (id === "explore") {
    return (
      <>
        <circle cx="16" cy="16" r="10" />
        <path d="M16 11v5l3 2" />
      </>
    );
  }

  return <path d="M16 4l11 20H5zM16 4v20" />;
}

export function Skills() {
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
      const list = section?.querySelector<HTMLElement>(".skills-list");
      if (!section || !list) return;

      const readToken = (name: string) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue(name)
          .trim();
      const rows = gsap.utils.toArray<HTMLElement>("[data-skill-row]");
      const dividers = gsap.utils.toArray<HTMLElement>(".skill-divider");
      const hoverQuery = window.matchMedia(HOVER_QUERY);
      const finePointer = hoverQuery;
      const tapQuery = window.matchMedia("(hover: none), (pointer: coarse)");
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let entrance: ReturnType<typeof gsap.timeline> | null = null;
      let themeTimer: ReturnType<typeof setInterval> | null = null;
      let activeTheme = "";

      if (!reduceMotion.matches) {
        gsap.set(dividers, { scaleX: 0, transformOrigin: "left center" });
        entrance = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
            scroller: window,
          },
        });
        entrance
          .to(
            dividers,
            {
              scaleX: 1,
              duration: 0.5,
              stagger: 0.1,
              ease: "power2.out",
            },
            0.08,
          )
          .from(
            rows,
            {
              y: 16,
              autoAlpha: 0,
              duration: 0.55,
              stagger: 0.1,
              ease: "power2.out",
            },
            0.22,
          );
      }

      const rowFromEvent = (event: Event) =>
        (event.target as HTMLElement).closest<HTMLElement>("[data-skill-row]");

      const isInside = (event: Event, row: HTMLElement) => {
        const related = (event as PointerEvent | FocusEvent).relatedTarget;
        return related instanceof Node && row.contains(related);
      };

      const stopThemeSync = () => {
        if (themeTimer !== null) {
          clearInterval(themeTimer);
          themeTimer = null;
        }
      };

      const syncActiveTheme = () => {
        const id = activeIdRef.current;
        if (!id) {
          stopThemeSync();
          return;
        }

        const row = rows.find((item) => item.dataset.skillId === id);
        const name = row?.querySelector<HTMLElement>(".skill-name");
        if (!row || !name) {
          stopThemeSync();
          return;
        }

        const token = readToken("--accent-ink");
        if (activeTheme === token) return;

        activeTheme = token;
        gsap.to(name, {
          color: token,
          duration: 0.24,
          ease: "power2.out",
          overwrite: "auto",
        });
      };

      const startThemeSync = () => {
        if (themeTimer !== null) return;
        activeTheme = readToken("--accent-ink");
        themeTimer = setInterval(syncActiveTheme, 200);
      };

      const preparePreview = () => {
        rows.forEach((row) => {
          const summary = row.querySelector<HTMLElement>(".skill-summary");
          const mark = row.querySelector<HTMLElement>(".skill-mark");
          const glyph = row.querySelector<HTMLElement>(".skill-glyph");

          if (summary) gsap.set(summary, { autoAlpha: 0, y: 6 });
          if (mark) gsap.set(mark, { autoAlpha: 0, y: 4, scale: 0.96 });
          if (glyph) gsap.set(glyph, { autoAlpha: 1 });
        });
      };

      const applyState = (
        row: HTMLElement,
        active: boolean,
        animatePreview: boolean,
      ) => {
        if (reduceMotion.matches) return;

        const accent = readToken("--accent-ink");
        const ink = readToken("--dark-ink");
        const content = row.querySelectorAll<HTMLElement>(
          ".skill-number, .skill-name, .skill-items",
        );

        gsap.to(content, {
          x: active ? 8 : 0,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        });
        gsap.to(row.querySelector(".skill-name"), {
          color: active ? accent : ink,
          duration: 0.24,
          ease: "power2.out",
          overwrite: "auto",
        });

        if (animatePreview) {
          const summary = row.querySelector<HTMLElement>(".skill-summary");
          const mark = row.querySelector<HTMLElement>(".skill-mark");
          const glyph = row.querySelector<HTMLElement>(".skill-glyph");

          if (summary) {
            gsap.to(summary, {
              autoAlpha: active ? 1 : 0,
              y: active ? 0 : 6,
              duration: 0.3,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
          if (mark) {
            gsap.to(mark, {
              autoAlpha: active ? 1 : 0,
              y: active ? 0 : 4,
              scale: active ? 1 : 0.96,
              duration: 0.3,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
          if (glyph) {
            gsap.to(glyph, {
              autoAlpha: active ? 0 : 1,
              duration: 0.3,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
        }
      };

      const activate = (
        row: HTMLElement,
        active: boolean,
        animatePreview: boolean,
      ) => {
        const id = row.dataset.skillId ?? null;
        if (active) {
          const previous = activeIdRef.current;
          setActive(id);
          if (previous && previous !== id) {
            rows.forEach((other) => {
              if (other.dataset.skillId === previous) {
                applyState(other, false, animatePreview);
              }
            });
          }
        } else if (activeIdRef.current === id) {
          setActive(null);
        }
        applyState(row, active, animatePreview);
        if (active && !reduceMotion.matches) startThemeSync();
        else stopThemeSync();
      };

      const focusIn = (row: HTMLElement) => activate(row, true, true);
      const focusOut = (event: FocusEvent, row: HTMLElement) => {
        const related = event.relatedTarget;
        if (related instanceof Element) {
          const nextRow = related.closest<HTMLElement>("[data-skill-row]");
          if (nextRow && nextRow !== row) {
            activate(row, false, true);
            return;
          }
        }
        if (related instanceof Node && list.contains(related)) return;
        activate(row, false, true);
      };

      const pointerOver = contextSafe((event: Event) => {
        if (!finePointer.matches) return;
        const pointer = event as PointerEvent;
        if (
          pointer.pointerType &&
          pointer.pointerType !== "mouse" &&
          pointer.pointerType !== "pen"
        ) {
          return;
        }
        const row = rowFromEvent(event);
        if (!row || isInside(event, row)) return;
        activate(row, true, true);
      });

      const pointerOut = contextSafe((event: Event) => {
        if (!finePointer.matches) return;
        const pointer = event as PointerEvent;
        if (
          pointer.pointerType &&
          pointer.pointerType !== "mouse" &&
          pointer.pointerType !== "pen"
        ) {
          return;
        }
        const row = rowFromEvent(event);
        if (!row || isInside(event, row)) return;
        activate(row, false, true);
      });

      const toggle = contextSafe((event: Event) => {
        if (finePointer.matches && event instanceof MouseEvent && event.detail !== 0) {
          return;
        }
        const row = rowFromEvent(event);
        const id = row?.dataset.skillId;
        if (!row || !id) return;
        activate(row, activeIdRef.current !== id, true);
      });

      const onFocusIn = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        if (row) focusIn(row);
      });
      const onFocusOut = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        if (row) focusOut(event as FocusEvent, row);
      });

      const bindHover = () => {
        if (!reduceMotion.matches) preparePreview();
        list.addEventListener("pointerover", pointerOver);
        list.addEventListener("pointerout", pointerOut);
        list.addEventListener("click", toggle);
        list.addEventListener("focusin", onFocusIn);
        list.addEventListener("focusout", onFocusOut);
        return () => {
          list.removeEventListener("pointerover", pointerOver);
          list.removeEventListener("pointerout", pointerOut);
          list.removeEventListener("click", toggle);
          list.removeEventListener("focusin", onFocusIn);
          list.removeEventListener("focusout", onFocusOut);
          rows.forEach((row) => {
            const summary = row.querySelector<HTMLElement>(".skill-summary");
            const mark = row.querySelector<HTMLElement>(".skill-mark");
            const glyph = row.querySelector<HTMLElement>(".skill-glyph");
            if (summary) gsap.set(summary, { clearProps: "all" });
            if (mark) gsap.set(mark, { clearProps: "all" });
            if (glyph) gsap.set(glyph, { clearProps: "all" });
            gsap.set(
              row.querySelectorAll(
                ".skill-number, .skill-name, .skill-items",
              ),
              { clearProps: "transform, color" },
            );
          });
        };
      };

      const bindTap = () => {
        if (!reduceMotion.matches) preparePreview();
        list.addEventListener("click", toggle);
        list.addEventListener("focusin", onFocusIn);
        list.addEventListener("focusout", onFocusOut);
        return () => {
          list.removeEventListener("click", toggle);
          list.removeEventListener("focusin", onFocusIn);
          list.removeEventListener("focusout", onFocusOut);
          rows.forEach((row) => {
            const summary = row.querySelector<HTMLElement>(".skill-summary");
            const mark = row.querySelector<HTMLElement>(".skill-mark");
            const glyph = row.querySelector<HTMLElement>(".skill-glyph");
            if (summary) gsap.set(summary, { clearProps: "all" });
            if (mark) gsap.set(mark, { clearProps: "all" });
            if (glyph) gsap.set(glyph, { clearProps: "all" });
            gsap.set(
              row.querySelectorAll(
                ".skill-number, .skill-name, .skill-items",
              ),
              { clearProps: "transform, color" },
            );
          });
        };
      };

      let detachHover: (() => void) | null = null;
      let detachTap: (() => void) | null = null;
      const syncInteractions = () => {
        detachHover?.();
        detachTap?.();
        detachHover = null;
        detachTap = null;
        if (finePointer.matches) detachHover = bindHover();
        else if (tapQuery.matches) detachTap = bindTap();
      };

      syncInteractions();
      hoverQuery.addEventListener("change", syncInteractions);
      tapQuery.addEventListener("change", syncInteractions);

      return () => {
        stopThemeSync();
        detachHover?.();
        detachTap?.();
        hoverQuery.removeEventListener("change", syncInteractions);
        tapQuery.removeEventListener("change", syncInteractions);
        entrance?.scrollTrigger?.kill();
        entrance?.kill();
      };
    },
    { scope: root },
  );

  useEffect(() => {
    ScrollTrigger.refresh();
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section
      id="capabilities"
      ref={root}
      className="section-light page-gutter py-24 md:py-36"
    >
      <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16 lg:gap-20">
        <Reveal
          className="skills-heading"
          start="top 78%"
          duration={0.55}
          y={18}
        >
          <p className="eyebrow">04 / Capabilities</p>
          <h2 className="display section-title mt-7">
            The
            <br />
            right
            <br />
            <span className="text-accent-ink">tools.</span>
          </h2>
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-ink/60 md:mt-8">
            Technology is a means, not a headline. I choose a focused set of
            tools to make thoughtful digital work.
          </p>
        </Reveal>
        <div className="skills-list" aria-label="Skills and tools">
          {skills.map((skill) => (
            <button
              key={skill.id}
              type="button"
              className="skill-row group relative grid min-h-20 w-full grid-cols-[2.75rem_minmax(0,1fr)_1.25rem] items-start gap-3 border-0 bg-transparent py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink md:min-h-24 md:grid-cols-[4rem_minmax(0,1fr)_1.5rem] md:gap-5 md:py-6"
              data-skill-row
              data-skill-id={skill.id}
              data-active={activeId === skill.id}
              aria-expanded={activeId === skill.id}
              aria-controls={`skill-summary-${skill.id}`}
            >
              <span
                className="skill-divider absolute inset-x-0 top-0 border-t border-ink/25"
                aria-hidden="true"
              />
              <span className="skill-number eyebrow pt-1">
                {skill.number}
              </span>
              <span className="min-w-0">
                <span className="skill-name display block text-2xl leading-tight text-dark-ink md:text-3xl lg:text-4xl">
                  {skill.group}
                </span>
                <span className="skill-items mt-2 block text-sm leading-relaxed text-ink/60 md:text-base">
                  {skill.items}
                </span>
                <span
                  id={`skill-summary-${skill.id}`}
                  className="skill-summary mt-2 block max-w-xl text-sm leading-relaxed text-ink/55"
                  aria-hidden={activeId !== skill.id}
                >
                  {skill.summary}
                </span>
              </span>
              <span
                className="skill-indicator relative mt-1 font-mono text-lg leading-none text-muted"
                aria-hidden="true"
              >
                <span className="skill-glyph">
                  {activeId === skill.id ? "−" : "+"}
                </span>
                <span className="skill-mark pointer-events-none absolute inset-0 grid place-items-center">
                  <svg
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <SkillMark id={skill.id} />
                  </svg>
                </span>
              </span>
            </button>
          ))}
          <span
            className="skill-divider block border-t border-ink/25"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
