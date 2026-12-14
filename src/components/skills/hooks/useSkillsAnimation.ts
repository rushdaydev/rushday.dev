import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type SkillsScope = RefObject<HTMLElement | null>;

export function useSkillsAnimation(scope: SkillsScope) {
  useGSAP(
    () => {
      const section = scope.current;
      if (
        !section ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const rows = Array.from(
        section.querySelectorAll<HTMLElement>("[data-skill-row]"),
      );
      const dividers = Array.from(
        section.querySelectorAll<HTMLElement>(".skill-divider"),
      );

      gsap.set(dividers, { scaleX: 0, transformOrigin: "left center" });

      const entrance = gsap.timeline({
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

      return () => {
        entrance.scrollTrigger?.kill();
        entrance.kill();
      };
    },
    { scope },
  );
}
