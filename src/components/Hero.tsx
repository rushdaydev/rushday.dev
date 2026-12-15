"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUpRight, Circle } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { profile } from "@/lib/content";

gsap.registerPlugin(useGSAP);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    (_, contextSafe = (fn) => fn) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        ".hero-line > span",
        { yPercent: 115, clipPath: "inset(0 0 100% 0)" },
        {
          yPercent: 0,
          clipPath: "inset(0 0 0% 0)",
          duration: 1.05,
          stagger: 0.1,
        },
      ).fromTo(
        ".hero-meta",
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.1 },
        "-=.45",
      );

      const ornament =
        root.current?.querySelector<HTMLElement>(".hero-ornament");
      if (!ornament || !pointer.matches) return;
      const moveX = gsap.quickTo(ornament, "x", {
        duration: 0.7,
        ease: "power2.out",
      });
      const moveY = gsap.quickTo(ornament, "y", {
        duration: 0.7,
        ease: "power2.out",
      });
      const move = contextSafe((event: PointerEvent) => {
        const rect = root.current!.getBoundingClientRect();
        moveX((event.clientX - rect.left - rect.width / 2) * 0.035);
        moveY((event.clientY - rect.top - rect.height / 2) * 0.035);
      });
      root.current?.addEventListener("pointermove", move, { passive: true });
      return () => root.current?.removeEventListener("pointermove", move);
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      className="page-gutter section-dark relative flex min-h-[100svh] flex-col justify-end pb-8 pt-28 md:pb-12"
    >
      <div
        className="hero-ornament absolute right-[8%] top-[22%] hidden h-24 w-24 rounded-full border border-white/10 md:block"
        aria-hidden="true"
      >
        <span className="absolute inset-[35%] rounded-full bg-accent" />
      </div>
      <div className="hero-meta mb-8 flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[.16em] text-white/50 md:mb-12 md:text-xs">
        <p className="flex items-center gap-2">
          <Circle
            size={8}
            className="text-accent"
            fill="currentColor"
            stroke="currentColor"
            aria-hidden="true"
          />{" "}
          Available for selected projects
        </p>
        <p>
          {profile.location} <span className="mx-2 text-white/20">/</span> UTC+7
        </p>
      </div>
      <h1 className="display hero-title max-w-[14ch] uppercase">
        <span className="word-mask hero-line">
          <span>Building</span>
        </span>
        <span className="word-mask hero-line">
          <span>digital</span>
        </span>
        <span className="word-mask hero-line text-accent">
          <span>experiences.</span>
        </span>
      </h1>
      <div className="hero-meta mt-8 flex flex-col justify-between gap-8 border-t border-white/20 pt-5 md:mt-12 md:flex-row md:items-end">
        <p className="max-w-xl text-base leading-relaxed text-white/70 md:text-xl">
          I build web experiences and code-driven visuals through software
          engineering, thoughtful interface work, and purposeful motion.
        </p>
        <a
          href="#about"
          className="group inline-flex min-h-12 items-center gap-3 self-start font-mono text-[11px] uppercase tracking-widest text-white transition-colors hover:text-accent"
        >
          SCROLL TO EXPLORE{" "}
          <span className="grid size-10 place-items-center rounded-full border border-white/30 transition-all group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
            <ArrowDown size={16} />
          </span>
          <span className="sr-only">Scroll to about section</span>
        </a>
      </div>
      <a
        href="#work"
        aria-label="Explore selected work"
        className="absolute bottom-10 right-[8%] hidden text-white/30 transition-colors hover:text-accent md:block"
      >
        <ArrowUpRight size={28} />
      </a>
    </section>
  );
}
