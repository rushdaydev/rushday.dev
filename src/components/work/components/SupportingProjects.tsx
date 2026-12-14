import type { SupportingProject } from "@/lib/content";
import { LineMask } from "./LineMask";
import { ProjectRow } from "./ProjectRow";

type SupportingProjectsProps = {
  projects: SupportingProject[];
};

export function SupportingProjects({ projects }: SupportingProjectsProps) {
  return (
    <div
      className="more-work px-[clamp(20px,4.2vw,76px)] pt-[clamp(38px,5.2vw,72px)] max-[561px]:pt-[38px]"
      id="more-work"
      aria-labelledby="more-work-title"
    >
      <div
        className="more-head grid grid-cols-[minmax(0,1fr)_minmax(250px,0.65fr)] items-end gap-8 border-b border-ink/17 pb-[26px] max-[821px]:grid-cols-1 max-[821px]:gap-[22px] max-[561px]:pb-[19px]"
        data-gsap="more-heading"
      >
        <div>
          <p
            className="micro m-0 font-mono text-[9px] tracking-[0.12em] leading-[1.5] text-muted uppercase"
            data-gsap="more-eyebrow"
          >
            Project index / Additional work
          </p>
          <h3
            className="mt-[9px] mb-0 font-display text-[clamp(2.8rem,4.6vw,4.8rem)] leading-[0.85] font-bold tracking-[-0.07em] max-[561px]:text-[clamp(2.8rem,12vw,4rem)]"
            id="more-work-title"
          >
            <LineMask animationTarget="more-heading-line">More</LineMask>
            <LineMask tone="accent-ink" animationTarget="more-heading-line">
              work.
            </LineMask>
          </h3>
        </div>
        <p
          className="more-intro mb-[3px] max-w-[43ch] text-[13px] leading-[1.65] text-muted-deep max-[561px]:text-[12px]"
          data-gsap="more-intro"
        >
          Additional projects across internal business tools and personal web
          systems, each with a different focus and set of constraints.
        </p>
      </div>

      <div className="project-list grid">
        {projects.map((project) => (
          <ProjectRow project={project} key={project.number} />
        ))}
      </div>
    </div>
  );
}
