"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);
const PARTICLES = [
  { x: "50%", y: "12%", size: "0.65rem", speed: 1 },
  { x: "83%", y: "30%", size: "0.4rem", speed: 0.7 },
  { x: "72%", y: "72%", size: "0.8rem", speed: 1.15 },
  { x: "27%", y: "77%", size: "0.5rem", speed: 0.8 },
  { x: "17%", y: "35%", size: "0.35rem", speed: 1.25 },
  { x: "50%", y: "50%", size: "1rem", speed: 0.55 },
];

export function Playground() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    (_, contextSafe = (fn) => fn) => {
      if (
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const field =
        root.current?.querySelector<HTMLElement>(".playground-field");
      const particles = gsap.utils.toArray<HTMLElement>(".orbit-particle");
      if (!field || particles.length === 0) return;
      const movers = particles.map((particle, index) => ({
        x: gsap.quickTo(particle, "x", {
          duration: 0.55 + index * 0.045,
          ease: "power3.out",
        }),
        y: gsap.quickTo(particle, "y", {
          duration: 0.55 + index * 0.045,
          ease: "power3.out",
        }),
        speed: PARTICLES[index]?.speed ?? 1,
      }));
      const move = contextSafe((event: PointerEvent) => {
        const rect = field.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        movers.forEach((mover) => {
          mover.x(nx * 48 * mover.speed);
          mover.y(ny * 38 * mover.speed);
        });
      });
      const reset = contextSafe(() =>
        movers.forEach((mover) => {
          mover.x(0);
          mover.y(0);
        }),
      );
      field.addEventListener("pointermove", move, { passive: true });
      field.addEventListener("pointerleave", reset);
      return () => {
        field.removeEventListener("pointermove", move);
        field.removeEventListener("pointerleave", reset);
      };
    },
    { scope: root },
  );

  return (
    <section
      id="playground"
      ref={root}
      className="page-gutter section-dark playground-section py-20 md:py-32"
    >
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">03 / Creative playground</p>
          <h2 className="display mt-5 text-5xl md:text-7xl">
            A little <span className="text-accent">curiosity.</span>
          </h2>
        </div>
        <span className="eyebrow hidden md:block">POINTER STUDY Nº 01</span>
      </div>
      <div
        className="playground-stage playground-field"
        aria-label="Interactive orbit study. Move your pointer across the field to shift the particles."
      >
        <div className="orbit orbit-track orbit-track-a" aria-hidden="true" />
        <div className="orbit orbit-track orbit-track-b" aria-hidden="true" />
        {PARTICLES.map((particle, index) => (
          <span
            key={index}
            className={`orbit-particle${index === PARTICLES.length - 1 ? " orbit-particle-core" : ""}`}
            style={{
              left: particle.x,
              top: particle.y,
              width: particle.size,
              height: particle.size,
            }}
            aria-hidden="true"
          />
        ))}
        <span className="playground-copy-desktop absolute bottom-5 left-5 max-w-xs font-mono text-[10px] leading-relaxed text-white/55 md:bottom-8 md:left-8 md:text-xs">
          Move through the field and see how a small system responds to your
          presence.
        </span>
        <span className="playground-copy-mobile absolute bottom-5 left-5 max-w-xs font-mono text-[10px] leading-relaxed text-white/55 md:hidden">
          A small system in motion.
        </span>
        <span className="absolute right-5 top-5 font-mono text-[10px] text-white/50 md:right-8 md:top-8">
          INTERACTION / 001
        </span>
      </div>
    </section>
  );
}
