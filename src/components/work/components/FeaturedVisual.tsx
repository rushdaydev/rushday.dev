import type { FeaturedProject } from "@/lib/content.type";

export function FeaturedVisual({ project }: { project: FeaturedProject }) {
  const flowStepClassName =
    "flow-step grid grid-cols-[26px_minmax(0,1fr)] items-center gap-[9px] min-h-[47px] border border-white/20 bg-ink/48 px-[10px] py-2 backdrop-blur-[5px] transition-[border-color,transform,background] duration-[240ms] [&:nth-child(2)]:translate-x-[10px] [&:nth-child(3)]:translate-x-[20px] [&:nth-child(3)]:border-accent/55 group-hover:[&:nth-child(1)]:translate-x-[4px] group-hover:[&:nth-child(2)]:translate-x-[14px] group-hover:[&:nth-child(3)]:translate-x-[24px] max-[561px]:min-h-[39px]";

  return (
    <div
      className="feature-visual group relative min-w-0 aspect-[16/10] overflow-hidden p-[clamp(18px,2.5vw,30px)] text-white isolate max-[821px]:aspect-[16/9] max-[561px]:aspect-square max-[561px]:p-4"
      role="img"
      aria-label={project.visual.description}
      data-gsap="feature-visual"
    >
      <div
        className="visual-head flex items-center justify-between gap-3"
        data-gsap="visual-labels"
      >
        <span className="visual-label font-mono text-[8px] tracking-[0.13em] text-white/63 uppercase">
          Project visual / 01
        </span>
        <span className="visual-label font-mono text-[8px] tracking-[0.13em] text-white/63 uppercase">
          {project.visual.transition}
        </span>
      </div>
      <div
        className="visual-core grid grid-cols-[minmax(0,1fr)_minmax(118px,0.62fr)] items-center gap-4 min-h-[70%] py-6 pb-[30px] max-[561px]:grid-cols-1 max-[561px]:gap-[22px] max-[561px]:min-h-[76%] max-[561px]:py-[25px] max-[561px]:pb-[23px]"
        aria-hidden="true"
      >
        <p
          className="visual-title m-0 font-display text-[clamp(2.3rem,5.4vw,5.5rem)] leading-[0.82] font-bold tracking-[-0.075em]"
          data-gsap="visual-title"
        >
          {project.visual.title}
          <span className="block text-accent">
            {project.visual.titleAccent}
          </span>
        </p>
        <div
          className="flow-stack ml-auto grid w-[78%] content-center gap-[7px] max-[561px]:w-[78%]"
          data-gsap="flow-stack"
        >
          {project.visual.steps.map((step, index) => (
            <div className={flowStepClassName} data-gsap="flow-step" key={step}>
              <b className="font-mono text-[9px] font-medium text-accent">
                {String(index + 1).padStart(2, "0")}
              </b>
              <span className="text-[10px] font-medium tracking-[0.04em] uppercase">
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div
        className="visual-foot flex items-center justify-between gap-3 border-t border-white/20 pt-3"
        data-gsap="visual-labels"
      >
        <span className="visual-label font-mono text-[8px] tracking-[0.13em] text-white/63 uppercase">
          {project.visual.category}
        </span>
        <span className="visual-label font-mono text-[8px] tracking-[0.13em] text-accent uppercase">
          {project.visual.caption}
        </span>
      </div>
    </div>
  );
}
