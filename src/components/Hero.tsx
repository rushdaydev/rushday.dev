"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUpRight, Circle } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { defaultSiteSettings } from "@/lib/content";
import type { SiteHeroSettings, SiteProfileSettings } from "@/lib/content.type";

gsap.registerPlugin(useGSAP);

type HeroProps = {
  profile?: SiteProfileSettings;
  hero?: SiteHeroSettings;
};

export function Hero({
  profile = defaultSiteSettings.profile,
  hero = defaultSiteSettings.hero,
}: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const rotateBoxRef = useRef<HTMLSpanElement>(null);
  const rotatingWords =
    hero.rotatingWords.length > 0
      ? hero.rotatingWords
      : defaultSiteSettings.hero.rotatingWords;

  useGSAP(
    (_, contextSafe = (fn) => fn) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
      const rotateBox = rotateBoxRef.current;
      const rotateWords = gsap.utils.toArray<HTMLElement>(
        ".hero-rotate-word",
        root.current,
      );

      const measureBoxWidth = (wordEl: HTMLElement): number => {
        if (!rotateBox) return Math.ceil(wordEl.getBoundingClientRect().width);
        const styles = getComputedStyle(rotateBox);
        const padX =
          (parseFloat(styles.paddingLeft) || 0) +
          (parseFloat(styles.paddingRight) || 0);
        return Math.ceil(wordEl.getBoundingClientRect().width + padX);
      };

      if (rotateBox && rotateWords.length > 0) {
        gsap.set(rotateBox, { width: measureBoxWidth(rotateWords[0]) });
      }

      if (rotateWords.length > 1) {
        gsap.set(rotateWords.slice(1), { yPercent: -115, autoAlpha: 0 });
        gsap.set(rotateWords[0], { yPercent: 0, autoAlpha: 1 });
      }

      let intervalId: ReturnType<typeof setInterval> | undefined;
      let rotateTl: gsap.core.Timeline | undefined;
      let currentIndex = 0;

      const handleResize = () => {
        if (!rotateBox || !rotateWords[currentIndex]) return;
        gsap.set(rotateBox, {
          width: measureBoxWidth(rotateWords[currentIndex]),
        });
      };

      window.addEventListener("resize", handleResize, { passive: true });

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
      )
        .fromTo(
          ".hero-meta",
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.1 },
          "-=.45",
        )
        .add(() => {
          if (!rotateBox || rotateWords.length < 2) return;
          intervalId = setInterval(() => {
            if (document.hidden) return;
            const prevIndex = currentIndex;
            const nextIndex = (currentIndex + 1) % rotateWords.length;
            currentIndex = nextIndex;
            rotateTl?.kill();
            rotateTl = gsap
              .timeline()
              .to(rotateWords[prevIndex], {
                yPercent: 115,
                autoAlpha: 0,
                duration: 0.55,
                ease: "power3.inOut",
              })
              .fromTo(
                rotateWords[nextIndex],
                { yPercent: -115, autoAlpha: 0 },
                {
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.55,
                  ease: "power3.inOut",
                },
                "<",
              )
              .to(
                rotateBox,
                {
                  width: measureBoxWidth(rotateWords[nextIndex]),
                  duration: 0.55,
                  ease: "power3.inOut",
                },
                "<",
              );
          }, 2600);
        });

      const ornament =
        root.current?.querySelector<HTMLElement>(".hero-ornament");
      let moveHandler: ((event: PointerEvent) => void) | undefined;

      if (ornament && pointer.matches && root.current) {
        const moveX = gsap.quickTo(ornament, "x", {
          duration: 0.7,
          ease: "power2.out",
        });
        const moveY = gsap.quickTo(ornament, "y", {
          duration: 0.7,
          ease: "power2.out",
        });
        moveHandler = contextSafe((event: PointerEvent) => {
          const rect = root.current!.getBoundingClientRect();
          moveX((event.clientX - rect.left - rect.width / 2) * 0.035);
          moveY((event.clientY - rect.top - rect.height / 2) * 0.035);
        });
        root.current.addEventListener("pointermove", moveHandler, {
          passive: true,
        });
      }

      return () => {
        window.removeEventListener("resize", handleResize);
        if (intervalId) clearInterval(intervalId);
        rotateTl?.kill();
        if (moveHandler) {
          root.current?.removeEventListener("pointermove", moveHandler);
        }
      };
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
          {profile.availability}
        </p>
        <p>
          {profile.location}{" "}
          <span className="mx-2 text-white/20">/</span> {profile.timezone}
        </p>
      </div>
      <h1 className="display hero-title max-w-[14ch] uppercase">
        <span className="word-mask hero-line">
          <span>Building</span>
        </span>
        <span className="word-mask hero-line">
          <span>digital</span>
        </span>
        <span className="word-mask hero-line">
          <span>
            <span className="sr-only">{rotatingWords[0]?.toLowerCase()}</span>
            <span
              ref={rotateBoxRef}
              aria-hidden="true"
              className="relative inline-grid overflow-hidden bg-accent px-[0.12em] pt-[0.04em] pb-[0.08em] align-baseline text-ink"
            >
              {rotatingWords.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className={
                    index === 0
                      ? "hero-rotate-word col-start-1 row-start-1 block whitespace-nowrap"
                      : "hero-rotate-word absolute top-[0.04em] left-[0.12em] block whitespace-nowrap opacity-0"
                  }
                >
                  {word}
                </span>
              ))}
            </span>
          </span>
        </span>
      </h1>
      <div className="hero-meta mt-8 flex flex-col justify-between gap-8 border-t border-white/20 pt-5 md:mt-12 md:flex-row md:items-end">
        <p className="max-w-xl text-base leading-relaxed text-white/70 md:text-xl">
          {hero.subtitle}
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
