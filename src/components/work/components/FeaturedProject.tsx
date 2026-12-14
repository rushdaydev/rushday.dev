import type { FeaturedProject as FeaturedProjectData } from "@/lib/content";
import { LineMask } from "./LineMask";
import { FeaturedVisual } from "./FeaturedVisual";

type FeaturedProjectProps = {
  project: FeaturedProjectData;
};

export function FeaturedProject({ project }: FeaturedProjectProps) {
  return (
    <div
      className="featured bg-ink px-[clamp(20px,4.2vw,76px)] pt-[clamp(22px,3.3vw,42px)] pb-[clamp(24px,3vw,34px)] text-white"
      data-gsap="featured-section"
    >
      <div
        className="section-bar mb-[clamp(24px,3vw,38px)] flex items-center justify-between gap-5 border-b border-white/18 pb-[14px] max-[561px]:mb-5 max-[561px]:flex-col max-[561px]:items-start max-[561px]:gap-[6px]"
        data-gsap="featured-bar"
      >
        <p className="micro m-0 font-mono text-[9px] tracking-[0.12em] leading-[1.5] text-white/62 uppercase">
          Selected work / Featured project
        </p>
        <p className="micro m-0 font-mono text-[9px] tracking-[0.12em] leading-[1.5] text-white/62 uppercase">
          {project.featuredLabel} · {project.year}
        </p>
      </div>

      <div className="feature-grid grid grid-cols-[minmax(0,1.42fr)_minmax(300px,0.88fr)] items-center gap-[clamp(28px,4.5vw,72px)] max-[1101px]:grid-cols-[minmax(0,1.25fr)_minmax(270px,0.85fr)] max-[1101px]:gap-[34px] max-[821px]:grid-cols-1 max-[821px]:gap-7">
        <FeaturedVisual project={project} />

        <div className="feature-copy min-w-0 py-2 max-[821px]:max-w-[660px]">
          <p
            className="micro m-0 font-mono text-[9px] tracking-[0.12em] leading-[1.5] text-white/62 uppercase"
            data-gsap="feature-micro"
          >
            {project.category} / {project.year}
          </p>
          <h3
            className="my-[13px] mb-5 font-display text-[clamp(3.1rem,5.2vw,5.6rem)] leading-[0.82] font-bold tracking-[-0.075em] text-balance max-[821px]:text-[clamp(3.5rem,9vw,5.5rem)] max-[561px]:text-[clamp(3.3rem,14vw,4.6rem)]"
            id="featured-title"
          >
            <LineMask animationTarget="featured-heading-line">
              {project.heading ?? project.title}
            </LineMask>
            {project.subheading ? (
              <LineMask tone="accent" animationTarget="featured-heading-line">
                {project.subheading}
              </LineMask>
            ) : null}
          </h3>
          <p
            className="feature-description m-0 max-w-[43ch] text-[14px] leading-[1.7] text-white/76 max-[821px]:max-w-[58ch]"
            data-gsap="feature-description"
          >
            {project.description}
          </p>
          <div
            className="project-tags mt-[22px] flex flex-wrap gap-[7px]"
            aria-label="Technologies used"
          >
            {project.tags.map((tag) => (
              <span
                className="tag inline-flex min-h-[27px] items-center border border-line-dark px-2 py-[5px] font-mono text-[8px] leading-[1.2] tracking-[0.08em] text-white/78 uppercase"
                key={tag}
                data-gsap="feature-tag"
              >
                {tag}
              </span>
            ))}
          </div>
          <dl
            className="feature-specs mt-[25px] grid max-w-[390px] grid-cols-2 gap-4 border-t border-line-dark pt-[15px] max-[561px]:max-w-full"
            data-gsap="feature-specs"
          >
            <div>
              <dt className="mb-[6px] font-mono text-[8px] tracking-[0.12em] text-white/50 uppercase">
                Sample output
              </dt>
              <dd className="m-0 text-[11px] leading-[1.45] text-white/88">
                {project.duration}
              </dd>
            </div>
            <div>
              <dt className="mb-[6px] font-mono text-[8px] tracking-[0.12em] text-white/50 uppercase">
                Video format
              </dt>
              <dd className="m-0 text-[11px] leading-[1.45] text-white/88">
                {project.specs}
              </dd>
            </div>
          </dl>
          <a
            className="project-link group mt-6 inline-flex min-h-11 items-center gap-[9px] border-b border-accent/65 py-2 font-mono text-[10px] tracking-[0.1em] text-accent uppercase transition-colors duration-200 hover:border-accent-hover hover:text-accent-hover"
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.linkLabel} ${project.title} (opens in a new tab)`}
            data-gsap="feature-link"
          >
            View {project.linkLabel}{" "}
            <span
              className="arrow transition-transform duration-200 group-hover:-translate-y-[3px] group-hover:translate-x-[3px]"
              aria-hidden="true"
            >
              ↗
            </span>
          </a>
          <p
            className="feature-note mt-[10px] mb-0 text-[11px] leading-[1.5] text-white/48"
            data-gsap="feature-note"
          >
            {project.note}
          </p>
        </div>
      </div>

      <div
        className="featured-bottom mt-[clamp(28px,4vw,46px)] flex items-center justify-between gap-5 border-t border-line-dark pt-[14px] max-[561px]:items-start max-[561px]:flex-col max-[561px]:gap-[7px]"
        data-gsap="featured-bottom"
      >
        <p className="micro m-0 font-mono text-[9px] tracking-[0.12em] leading-[1.5] text-white/62 uppercase">
          Featured project
        </p>
        <p className="micro m-0 font-mono text-[9px] tracking-[0.12em] leading-[1.5] text-white/62 uppercase">
          More selected work below ↓
        </p>
      </div>
    </div>
  );
}
