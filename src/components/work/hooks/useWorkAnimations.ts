import { type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type AnimationScope = RefObject<HTMLElement | null>;

function find<T extends Element>(root: ParentNode, name: string) {
  return root.querySelector<T>(`[data-gsap="${name}"]`);
}

function findAll<T extends Element>(root: ParentNode, name: string) {
  return Array.from(root.querySelectorAll<T>(`[data-gsap="${name}"]`));
}

function animateIntro(root: HTMLElement) {
  const topbar = find<HTMLElement>(root, "work-topbar");
  const eyebrow = find<HTMLElement>(root, "intro-eyebrow");
  const headingLines = findAll<HTMLElement>(root, "intro-heading-line");
  const copy = find<HTMLElement>(root, "intro-copy");
  const facts = findAll<HTMLElement>(root, "intro-fact");

  const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (topbar) timeline.from(topbar, { y: 8, autoAlpha: 0, duration: 0.45 });
  if (eyebrow) {
    timeline.from(eyebrow, { y: 12, autoAlpha: 0, duration: 0.5 }, "-=0.3");
  }
  if (headingLines.length) {
    timeline.from(
      headingLines,
      { yPercent: 110, duration: 0.8, stagger: 0.1 },
      "-=0.35",
    );
  }
  if (copy)
    timeline.from(copy, { y: 16, autoAlpha: 0, duration: 0.65 }, "-=0.55");
  if (facts.length) {
    timeline.from(
      facts,
      { y: 8, autoAlpha: 0, duration: 0.5, stagger: 0.08 },
      "-=0.45",
    );
  }
}

function animateFeatured(root: HTMLElement, isDesktop: boolean) {
  const section = find<HTMLElement>(root, "featured-section");
  if (!section) return;

  const sectionBar = find<HTMLElement>(section, "featured-bar");
  const visual = find<HTMLElement>(section, "feature-visual");
  const visualLabels = findAll<HTMLElement>(section, "visual-labels");
  const visualTitle = find<HTMLElement>(section, "visual-title");
  const flowStack = find<HTMLElement>(section, "flow-stack");
  const flowSteps = findAll<HTMLElement>(section, "flow-step");
  const headlineLines = findAll<HTMLElement>(section, "featured-heading-line");
  const featureMicro = find<HTMLElement>(section, "feature-micro");
  const description = find<HTMLElement>(section, "feature-description");
  const tags = findAll<HTMLElement>(section, "feature-tag");
  const specs = find<HTMLElement>(section, "feature-specs");
  const link = find<HTMLElement>(section, "feature-link");
  const note = find<HTMLElement>(section, "feature-note");
  const bottom = find<HTMLElement>(section, "featured-bottom");

  const timeline = gsap.timeline({
    scrollTrigger: { trigger: section, start: "top 82%", once: true },
  });

  if (sectionBar) {
    timeline.from(sectionBar, {
      y: isDesktop ? 12 : 8,
      autoAlpha: 0,
      duration: isDesktop ? 0.5 : 0.45,
    });
  }
  if (visual) {
    if (isDesktop) {
      timeline.fromTo(
        visual,
        { clipPath: "inset(0 100% 0 0)", scale: 1.025 },
        {
          clipPath: "inset(0 0% 0 0)",
          scale: 1,
          duration: 0.9,
          ease: "power3.out",
        },
        0.05,
      );
    } else {
      timeline.from(visual, { y: 16, autoAlpha: 0, duration: 0.6 }, "-=0.35");
    }
  }
  if (visualLabels.length) {
    timeline.from(
      visualLabels,
      { y: 8, autoAlpha: 0, duration: isDesktop ? 0.45 : 0.4 },
      isDesktop ? "-=0.55" : "-=0.4",
    );
  }
  if (visualTitle) {
    timeline.from(
      visualTitle,
      { y: 12, autoAlpha: 0, duration: isDesktop ? 0.55 : 0.5 },
      isDesktop ? "-=0.35" : "-=0.3",
    );
  }
  if (isDesktop && flowStack) {
    timeline.from(flowStack, { autoAlpha: 0, duration: 0.4 }, "-=0.3");
  }
  if (flowSteps.length) {
    timeline.from(
      flowSteps,
      {
        autoAlpha: 0,
        duration: isDesktop ? 0.45 : 0.4,
        stagger: 0.08,
      },
      "-=0.25",
    );
  }
  if (headlineLines.length) {
    timeline.from(
      headlineLines,
      { yPercent: 110, duration: 0.8, stagger: 0.1, ease: "power3.out" },
      "-=0.4",
    );
  }
  if (featureMicro) {
    timeline.from(featureMicro, { y: 8, autoAlpha: 0, duration: 0.4 }, "-=0.3");
  }
  if (description) {
    timeline.from(
      description,
      {
        y: isDesktop ? 16 : 12,
        autoAlpha: 0,
        duration: isDesktop ? 0.65 : 0.55,
      },
      "-=0.55",
    );
  }
  if (tags.length) {
    timeline.from(
      tags,
      {
        y: isDesktop ? 12 : 8,
        autoAlpha: 0,
        duration: isDesktop ? 0.5 : 0.4,
        stagger: isDesktop ? 0.08 : 0.06,
      },
      "-=0.45",
    );
  }
  if (specs) {
    timeline.from(
      specs,
      { y: isDesktop ? 12 : 8, autoAlpha: 0, duration: isDesktop ? 0.5 : 0.45 },
      "-=0.35",
    );
  }
  if (link) {
    timeline.from(
      link,
      { y: 8, autoAlpha: 0, duration: isDesktop ? 0.5 : 0.45 },
      "-=0.35",
    );
  }
  if (note) {
    timeline.from(
      note,
      { y: 8, autoAlpha: 0, duration: isDesktop ? 0.4 : 0.4 },
      "-=0.25",
    );
  }
  if (bottom) {
    timeline.from(bottom, { y: 8, autoAlpha: 0, duration: 0.5 }, "-=0.3");
  }
}

function animateMoreHeading(root: HTMLElement, isDesktop: boolean) {
  const heading = find<HTMLElement>(root, "more-heading");
  if (!heading) return;

  const eyebrow = find<HTMLElement>(heading, "more-eyebrow");
  const headingLines = findAll<HTMLElement>(heading, "more-heading-line");
  const intro = find<HTMLElement>(heading, "more-intro");
  const timeline = gsap.timeline({
    scrollTrigger: { trigger: heading, start: "top 82%", once: true },
  });

  if (eyebrow) {
    timeline.from(eyebrow, {
      y: 8,
      autoAlpha: 0,
      duration: isDesktop ? 0.5 : 0.45,
    });
  }
  if (headingLines.length) {
    timeline.from(
      headingLines,
      { yPercent: 110, duration: 0.8, stagger: 0.1, ease: "power3.out" },
      "-=0.35",
    );
  }
  if (intro) {
    timeline.from(
      intro,
      {
        y: isDesktop ? 16 : 12,
        autoAlpha: 0,
        duration: isDesktop ? 0.65 : 0.55,
      },
      "-=0.55",
    );
  }
}

function animateProjectRows(root: HTMLElement, isDesktop: boolean) {
  findAll<HTMLElement>(root, "project-row").forEach((row) => {
    const art = find<HTMLElement>(row, "project-art");
    const meta = find<HTMLElement>(row, "project-meta");
    const title = find<HTMLElement>(row, "project-title");
    const description = find<HTMLElement>(row, "project-description");
    const stack = find<HTMLElement>(row, "project-stack");
    const actions = find<HTMLElement>(row, "project-actions");
    const summary = find<HTMLElement>(row, "project-summary");
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: row, start: "top 82%", once: true },
    });

    if (art) {
      if (isDesktop) {
        timeline.fromTo(
          art,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.8,
            ease: "power3.out",
          },
        );
      } else {
        timeline.from(art, { y: 16, autoAlpha: 0, duration: 0.6 });
      }
    }
    if (meta) {
      timeline.from(
        meta,
        { y: 12, autoAlpha: 0, duration: isDesktop ? 0.5 : 0.45 },
        isDesktop ? "-=0.6" : "-=0.45",
      );
    }
    if (title) {
      timeline.from(
        title,
        {
          y: isDesktop ? 16 : 12,
          autoAlpha: 0,
          duration: isDesktop ? 0.55 : 0.45,
        },
        isDesktop ? "-=0.4" : "-=0.35",
      );
    }
    if (description) {
      timeline.from(
        description,
        {
          y: isDesktop ? 16 : 12,
          autoAlpha: 0,
          duration: isDesktop ? 0.55 : 0.45,
        },
        isDesktop ? "-=0.35" : "-=0.3",
      );
    }
    if (stack) {
      timeline.from(
        stack,
        {
          y: isDesktop ? 12 : 8,
          autoAlpha: 0,
          duration: isDesktop ? 0.5 : 0.4,
        },
        isDesktop ? "-=0.35" : "-=0.25",
      );
    }
    if (actions) {
      timeline.from(
        actions,
        {
          y: isDesktop ? 12 : 8,
          autoAlpha: 0,
          duration: isDesktop ? 0.5 : 0.4,
        },
        isDesktop ? "-=0.35" : "-=0.25",
      );
    }
    if (summary) {
      timeline.from(
        summary,
        { y: 8, autoAlpha: 0, duration: 0.4 },
        isDesktop ? "-=0.3" : "-=0.25",
      );
    }
  });
}

export function useWorkAnimations(scope: AnimationScope) {
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const root = scope.current;
      if (!root) return;

      animateIntro(root);

      const media = gsap.matchMedia();
      const animateAtBreakpoint = (isDesktop: boolean) => {
        animateFeatured(root, isDesktop);
        animateMoreHeading(root, isDesktop);
        animateProjectRows(root, isDesktop);
      };

      media.add("(min-width: 821px)", () => animateAtBreakpoint(true));
      media.add("(max-width: 820px)", () => animateAtBreakpoint(false));

      return () => media.revert();
    },
    { scope },
  );
}
