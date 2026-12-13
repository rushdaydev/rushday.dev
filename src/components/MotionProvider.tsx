"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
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
    };
  }, [lenis]);
  return null;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    ScrollTrigger.refresh();
    history.scrollRestoration = "auto";
  }, [pathname]);

  useEffect(() => {
    const update = () => ScrollTrigger.update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <ReactLenis root options={{ autoRaf: false, smoothWheel: true }}>
      <ScrollSync />
      {children}
    </ReactLenis>
  );
}
