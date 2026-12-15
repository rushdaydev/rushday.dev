"use client";

import "./work.css";

import { useRef } from "react";
import {
  type FeaturedProject as FeaturedProjectData,
  type SupportingProject,
} from "@/lib/content.type";
import { projects } from "@/lib/content";
import { FeaturedProject } from "@/components/work/components/FeaturedProject";
import { SupportingProjects } from "@/components/work/components/SupportingProjects";
import { WorkIntro } from "@/components/work/components/WorkIntro";
import { useWorkAnimations } from "./hooks/useWorkAnimations";

export function Work() {
  const root = useRef<HTMLElement>(null);
  const featured =
    projects.find(
      (project): project is FeaturedProjectData => project.featured,
    ) ?? projects[0];
  const indexProjects = projects.filter(
    (project): project is SupportingProject => !project.featured,
  );

  useWorkAnimations(root);

  if (!featured) return null;

  return (
    <section
      id="work"
      ref={root}
      aria-labelledby="work-heading"
      className="work-section bg-paper text-ink [&_a]:text-inherit [&_h1]:break-words [&_h2]:break-words [&_h3]:break-words [&_p]:break-words"
    >
      <WorkIntro />
      <FeaturedProject project={featured} />
      <SupportingProjects projects={indexProjects} />

      <footer className="footer mt-[clamp(32px,4.5vw,58px)] flex items-center justify-between gap-5 border-t border-ink/17 px-[clamp(20px,4.2vw,76px)] pt-[18px] pb-[25px] max-[561px]:items-start max-[561px]:flex-col max-[561px]:gap-[13px]">
        <p className="footer-meta m-0 font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
          02 / Selected work — end
        </p>
        <a
          className="back-top inline-flex items-center gap-2 font-mono text-[8px] tracking-[0.1em] text-muted-deep uppercase hover:text-accent-ink"
          href="#top"
        >
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </section>
  );
}
