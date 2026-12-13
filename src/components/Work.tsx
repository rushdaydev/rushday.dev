"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { projects } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

gsap.registerPlugin(ScrollTrigger, useGSAP);
type Project = (typeof projects)[number];

function ProjectArtwork({ project }: { project: Project }) {
  if (project.image)
    return (
      <Image
        src={project.image}
        alt={`${project.title} preview`}
        fill
        sizes="(max-width: 767px) 92vw, 56vw"
        className="project-image object-cover"
      />
    );
  return (
    <div
      className={`project-type-art ${project.theme === "ledger" ? "project-type-art-light" : "project-type-art-dark"}`}
      aria-hidden="true"
    >
      <span className="project-art-index">
        {project.number} / {project.category}
      </span>
      <span className="project-art-title display">
        {project.theme === "ledger" ? (
          <>
            A<span className="project-art-accent">/</span>
          </>
        ) : (
          <>
            R<span className="project-art-accent">.</span>DEV
          </>
        )}
      </span>
      <span className="project-art-caption">
        {project.theme === "ledger"
          ? "Interface systems"
          : "Independent digital practice"}
      </span>
    </div>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const media = gsap.matchMedia();
      media.add("(min-width: 768px)", () => {
        const rows = gsap.utils.toArray<HTMLElement>("[data-project-row]");
        rows.forEach((row) => {
          const image = row.querySelector<HTMLElement>(".project-visual");
          const info = row.querySelectorAll<HTMLElement>(".project-info > *");
          if (image)
            gsap.fromTo(
              image,
              { clipPath: "inset(0 0 100% 0)" },
              {
                clipPath: "inset(0 0 0% 0)",
                duration: 1,
                ease: "power3.inOut",
                scrollTrigger: { trigger: row, start: "top 78%", once: true },
              },
            );
          gsap.from(info, {
            y: 16,
            autoAlpha: 0,
            duration: 0.55,
            stagger: 0.055,
            ease: "power2.out",
            scrollTrigger: { trigger: row, start: "top 78%", once: true },
          });
        });
      });
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="work"
      ref={root}
      className="page-gutter section-dark work-section py-24 md:py-40"
    >
      <div className="mb-10 flex flex-col justify-between gap-5 md:mb-16 md:flex-row md:items-end">
        <Reveal>
          <p className="eyebrow">02 / Selected work</p>
          <h2 className="display section-title mt-6">
            A few things
            <br />
            made <span className="text-[#FA5D29]">real.</span>
          </h2>
        </Reveal>
        <p className="max-w-xs text-sm leading-relaxed text-white/55">
          Web, motion, and small systems built to be useful—and a little
          unexpected.
        </p>
      </div>
      <div className="project-list">
        {projects.map((project) => (
          <article
            className="project-row"
            data-project-row
            key={project.number}
          >
            <span className="project-index eyebrow pt-1">
              /{project.number}
            </span>
            <div className="project-visual">
              <ProjectArtwork project={project} />
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title}`}
                className="project-open"
              >
                <span className="project-open-icon">
                  <ArrowUpRight size={22} />
                </span>
              </a>
            </div>
            <div className="project-info pt-1 md:pt-2">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow">{project.category}</p>
                <span className="eyebrow">{project.year}</span>
              </div>
              <h3 className="display mt-5 text-3xl md:text-5xl">
                {project.title}
              </h3>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
                {project.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="project-tag font-mono text-[10px] text-white/45"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link mt-6 inline-flex min-h-11 items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#FA5D29]"
              >
                Explore project <ArrowUpRight size={14} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
