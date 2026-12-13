"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  clip?: boolean;
  y?: number;
  duration?: number;
  start?: string;
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  clip = false,
  y,
  duration = 0.7,
  start = "top 88%",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const offset = y ?? (clip ? 18 : 24);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        ref.current,
        clip
          ? { clipPath: "inset(0 0 100% 0)", y: offset }
          : { y: offset, autoAlpha: 0 },
        {
          clipPath: clip ? "inset(0 0 0% 0)" : undefined,
          y: 0,
          autoAlpha: 1,
          duration: clip ? 1 : duration,
          delay,
          ease: "power2.out",
          scrollTrigger: { trigger: ref.current, start, once: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
