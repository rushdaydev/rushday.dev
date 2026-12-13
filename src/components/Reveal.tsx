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
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  clip = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        ref.current,
        clip
          ? { clipPath: "inset(0 0 100% 0)", y: 18 }
          : { y: 24, autoAlpha: 0 },
        {
          clipPath: clip ? "inset(0 0 0% 0)" : undefined,
          y: 0,
          autoAlpha: 1,
          duration: clip ? 1 : 0.7,
          delay,
          ease: "power2.out",
          scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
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
