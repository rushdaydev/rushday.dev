"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function ScrollSync() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    const update = () => ScrollTrigger.update();
    lenis.on("scroll", update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      lenis.off("scroll", update);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, [lenis]);
  return null;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [smoothScrollEnabled, setSmoothScrollEnabled] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateScrollMode = () => {
      const hostname = window.location.hostname.toLowerCase();
      const isCms =
        pathname.startsWith("/cms") ||
        hostname === "cms.rushday.dev" ||
        hostname.startsWith("cms.");
      setSmoothScrollEnabled(!isCms && !mediaQuery.matches);
    };

    updateScrollMode();
    mediaQuery.addEventListener("change", updateScrollMode);
    return () => mediaQuery.removeEventListener("change", updateScrollMode);
  }, [pathname]);

  useEffect(() => {
    if (!smoothScrollEnabled) return;
    ScrollTrigger.refresh();
    history.scrollRestoration = "auto";
  }, [pathname, smoothScrollEnabled]);

  if (!smoothScrollEnabled) return <>{children}</>;

  return (
    <ReactLenis root options={{ autoRaf: false, smoothWheel: true }}>
      <ScrollSync />
      {children}
    </ReactLenis>
  );
}

