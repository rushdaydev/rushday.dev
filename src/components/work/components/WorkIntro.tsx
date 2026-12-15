import { LineMask } from "./LineMask";

export function WorkIntro() {
  return (
    <>
      <header
        className="topbar flex items-center justify-between gap-6 border-b border-ink/17 px-[clamp(20px,4.2vw,76px)] py-[17px] max-[561px]:items-start max-[561px]:gap-3 max-[561px]:py-[15px]"
        data-gsap="work-topbar"
      >
        <a
          className="brand inline-flex items-center gap-[10px] font-mono text-[9px] tracking-[0.14em] uppercase whitespace-nowrap"
          href="#top"
          aria-label="Back to the top"
        >
          <span
            className="brand-mark size-[7px] shrink-0 bg-accent"
            aria-hidden="true"
          />
          <span>02 / Selected work</span>
        </a>
        <p className="top-meta m-0 text-right font-mono text-[9px] tracking-[0.12em] text-muted uppercase max-[561px]:max-w-[145px] max-[561px]:text-[8px]">
          Web applications · Interfaces · Creative tools
        </p>
      </header>

      <div className="intro grid grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)] items-end gap-[clamp(28px,5vw,76px)] px-[clamp(20px,4.2vw,76px)] pt-[clamp(36px,5vw,68px)] pb-[clamp(30px,4vw,52px)] max-[821px]:grid-cols-1 max-[821px]:gap-[22px] max-[561px]:pt-[34px] max-[561px]:pb-7">
        <div className="intro-left">
          <p
            className="eyebrow mb-[15px] font-mono text-[9px] tracking-[0.14em] text-muted uppercase"
            data-gsap="intro-eyebrow"
          >
            Selected work / 2024—2026
          </p>
          <h2
            className="m-0 max-w-[9ch] font-display text-[clamp(3.8rem,8vw,8rem)] leading-[0.82] font-bold tracking-[-0.078em] text-balance max-[561px]:text-[clamp(3.4rem,15vw,5.1rem)]"
            id="work-heading"
          >
            <LineMask animationTarget="intro-heading-line">Selected</LineMask>
            <LineMask tone="accent-ink" animationTarget="intro-heading-line">
              work.
            </LineMask>
          </h2>
        </div>
        <div className="intro-copy max-w-[43ch] pb-1 max-[821px]:max-w-[58ch]">
          <p
            className="m-0 text-[14px] leading-[1.7] text-muted-deep max-[561px]:text-[13px]"
            data-gsap="intro-copy"
          >
            A selection of web applications, interfaces, and creative tools.
            The projects range from an illustration portfolio and internal
            business software to a workflow for turning articles and scripts
            into explainer videos.
          </p>
          <ul className="intro-facts m-0 mt-[21px] flex list-none flex-wrap gap-x-[17px] gap-y-[9px] border-t border-ink/17 p-0 pt-[13px] font-mono text-[9px] tracking-[0.08em] text-muted uppercase max-[561px]:gap-x-3 max-[561px]:gap-y-2 max-[561px]:text-[8px]">
            <li data-gsap="intro-fact">Web applications</li>
            <li data-gsap="intro-fact">Creative tooling</li>
            <li data-gsap="intro-fact">Interface systems</li>
          </ul>
        </div>
      </div>
    </>
  );
}
