"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Playground() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(max-width: 767px)").matches) return;
    gsap.to(".playground-orbit", { rotation: 24, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } });
    gsap.fromTo(".playground-copy", { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
  }, { scope: root });
  return <section id="playground" ref={root} className="page-gutter section-dark py-20 md:py-32">
    <div className="mb-8 flex items-end justify-between gap-4"><div><p className="eyebrow">03 / Creative playground</p><h2 className="display mt-5 text-5xl md:text-7xl">A little <span className="text-[#FA5D29]">curiosity.</span></h2></div><span className="eyebrow hidden md:block">CSS / MOTION STUDY Nº 01</span></div>
    <div className="playground-stage"><div className="playground-orbit orbit" aria-hidden="true"><span className="orbit-core"/></div><p className="playground-copy absolute bottom-5 left-5 max-w-xs font-mono text-[10px] leading-relaxed text-white/55 md:bottom-8 md:left-8 md:text-xs">Movement is a material. This small study explores a system in orbit—drawn in CSS, nudged by scroll.</p><span className="absolute right-5 top-5 font-mono text-[10px] text-white/40 md:right-8 md:top-8">PLAY / 001</span></div>
  </section>;
}
