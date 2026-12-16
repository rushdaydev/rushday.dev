import type { SupportingProject } from "@/lib/content.type";
import type { ReactNode } from "react";
import Image from "next/image";

type ProjectRowProps = {
  project: SupportingProject;
};

function getArtwork(theme: SupportingProject["theme"]): {
  className: string;
  topLabelClassName: string;
  bottomLabelClassName: string;
  content: ReactNode;
} {
  switch (theme) {
    case "ledger":
      return {
        className: "ledger-art bg-surface-light text-dark-ink",
        topLabelClassName: "text-dark-ink/65",
        bottomLabelClassName: "text-dark-ink/60",
        content: (
          <div
            className="ledger-lines my-[14px] grid gap-[7px]"
            aria-hidden="true"
          >
            <div className="ledger-line grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-dark-ink/20 pb-[5px] font-mono text-[8px] tracking-[0.04em] uppercase">
              <span>01 / Entries</span>
              <span className="text-accent-ink">Open</span>
            </div>
            <div className="ledger-line grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-dark-ink/20 pb-[5px] font-mono text-[8px] tracking-[0.04em] uppercase">
              <span>02 / Reports</span>
              <span className="text-accent-ink">View</span>
            </div>
            <div className="ledger-line grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-dark-ink/20 pb-[5px] font-mono text-[8px] tracking-[0.04em] uppercase">
              <span>03 / Records</span>
              <span className="text-accent-ink">List</span>
            </div>
          </div>
        ),
      };
    default: {
      const unreachableTheme: never = theme;
      return unreachableTheme;
    }
  }
}

export function ProjectRow({ project }: ProjectRowProps) {
  const artwork = getArtwork(project.theme);

  return (
    <article
      className={`project-row group grid grid-cols-[minmax(160px,220px)_minmax(250px,1fr)_minmax(185px,235px)_minmax(130px,170px)] items-start gap-[clamp(18px,2.3vw,34px)] border-b border-ink/17 py-[clamp(28px,3.7vw,48px)] max-[1101px]:grid-cols-[minmax(145px,190px)_minmax(220px,1fr)_minmax(170px,210px)] max-[821px]:grid-cols-[minmax(145px,190px)_minmax(0,1fr)] max-[821px]:gap-y-[18px] max-[821px]:gap-x-6 max-[561px]:grid-cols-1 max-[561px]:gap-4 max-[561px]:py-[25px]`}
      aria-labelledby={`project-${project.number}-title`}
      data-gsap="project-row"
    >
      <div
        className={`project-art relative flex w-full flex-col justify-between overflow-hidden p-[13px] ${project.image ? "aspect-video bg-ink" : "aspect-[4/3]"} transition-transform duration-[350ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:-translate-y-1 group-focus-within:-translate-y-1 max-[561px]:max-w-none max-[561px]:aspect-[16/8.5] ${project.image ? "" : artwork.className}`}
        role="img"
        aria-label={project.labels.artworkDescription}
        data-gsap="project-art"
      >
        <div
          className={`art-top flex justify-between gap-2 font-mono text-[8px] tracking-[0.08em] uppercase ${artwork.topLabelClassName}`}
        >
          <span>
            {project.number} / {project.year}
          </span>
          <span>{project.labels.artworkTop}</span>
        </div>
        {project.image ? (
          <Image
            src={project.image}
            alt=""
            aria-hidden="true"
            fill
            sizes="(max-width: 561px) 100vw, 220px"
            className="object-cover"
          />
        ) : (
          artwork.content
        )}
        {project.image && project.labels.artworkDisclaimer ? (
          <span className="pointer-events-none absolute bottom-2 left-2 z-10 border border-white/15 bg-ink/80 px-2 py-0.5 font-mono text-[8px] tracking-[0.08em] text-white/85 uppercase backdrop-blur-sm">
            {project.labels.artworkDisclaimer}
          </span>
        ) : null}
        <div
          className={`art-bottom flex justify-between gap-2 font-mono text-[8px] tracking-[0.08em] uppercase ${artwork.bottomLabelClassName}`}
        >
          <span>{project.title}</span>
          <span>{project.labels.artworkBottom}</span>
        </div>
      </div>

      <div className="project-copy min-w-0">
        <p
          className="project-meta mt-[2px] mb-[9px] font-mono text-[8px] leading-[1.5] tracking-[0.1em] text-muted uppercase"
          data-gsap="project-meta"
        >
          {project.number} / {project.year} · {project.labels.index}
        </p>
        <h4
          className="mb-[9px] mt-0 font-display text-[clamp(1.9rem,2.7vw,2.8rem)] leading-[0.9] font-bold tracking-[-0.06em] max-[561px]:text-[2.25rem]"
          id={`project-${project.number}-title`}
          data-gsap="project-title"
        >
          {project.title}
        </h4>
        <p
          className="m-0 max-w-[57ch] text-[13px] leading-[1.65] text-muted-deep"
          data-gsap="project-description"
        >
          {project.description}
        </p>
      </div>

      <div
        className="stack-block min-w-0 border-t border-ink/17 pt-[9px] max-[821px]:col-start-2 max-[821px]:row-start-2 max-[561px]:col-start-1 max-[561px]:row-auto"
        data-gsap="project-stack"
      >
        <p className="micro mb-3 mt-0 font-mono text-[9px] tracking-[0.12em] leading-[1.5] text-muted uppercase">
          Technology
        </p>
        <ul className="project-tags m-0 mt-0 flex list-none flex-wrap gap-[6px] p-0">
          {project.tags.map((tag) => (
            <li
              className="tag inline-flex min-h-[25px] items-center border border-ink/17 px-2 py-[5px] font-mono text-[8px] leading-[1.2] tracking-[0.08em] text-muted-deep uppercase"
              key={tag}
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="project-actions flex min-w-0 flex-col items-start gap-[9px] border-t border-ink/17 pt-[9px] max-[1101px]:col-span-2 max-[1101px]:col-start-2 max-[1101px]:flex-row max-[1101px]:items-center max-[1101px]:justify-between max-[1101px]:border-0 max-[1101px]:pt-0 max-[821px]:col-span-1 max-[821px]:col-start-1 max-[821px]:row-start-2 max-[821px]:flex-col max-[821px]:items-start max-[821px]:justify-start max-[821px]:border-t max-[821px]:pt-[9px] max-[561px]:col-start-1 max-[561px]:row-auto max-[561px]:flex-row max-[561px]:items-center max-[561px]:justify-between"
        data-gsap="project-actions"
      >
        <p className="project-meta m-0 font-mono text-[8px] leading-[1.5] tracking-[0.1em] text-muted uppercase">
          {project.labels.action}
        </p>
        <a
          className="text-link inline-flex min-h-10 items-center gap-2 border-b border-ink/17 py-[7px] font-mono text-[9px] tracking-[0.1em] text-dark-ink uppercase transition-colors duration-200 hover:border-accent-ink hover:text-accent-ink"
          href={project.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.labels.link} for ${project.title} (opens in a new tab)`}
        >
          {project.labels.link}{" "}
          <span className="arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      </div>

      <details className="project-details col-start-2 col-end-[-1] mt-px border-t border-ink/12 max-[1101px]:col-start-2 max-[821px]:col-span-2 max-[561px]:col-span-1 max-[561px]:mt-0">
        <summary
          className="flex min-h-[42px] cursor-pointer list-none items-center justify-between gap-3 py-[7px] font-mono text-[8px] tracking-[0.11em] text-muted-deep uppercase"
          data-gsap="project-summary"
        >
          Project overview
        </summary>
        {project.brief ? (
          <p className="mb-[15px] mt-0 max-w-[76ch] text-[12px] leading-[1.65] text-muted-deep">
            {project.brief}
          </p>
        ) : null}
      </details>
    </article>
  );
}
