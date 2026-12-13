import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

function ProjectArtwork({ project }: { project: (typeof projects)[number] }) {
  if (project.image) return <Image src={project.image} alt={`${project.title} preview`} fill sizes="(max-width: 767px) 90vw, 30vw" className="object-cover" />;
  return <div className={`grid h-full w-full place-items-center ${project.theme === "ledger" ? "bg-[#ddd9ce] text-[#222]" : "bg-[#252525] text-white"}`}>
    {project.theme === "ledger" ? <div className="w-[72%] border-y border-black/40 py-5 font-mono text-[clamp(.6rem,1.5vw,1.1rem)]"><div className="flex justify-between border-b border-black/20 pb-2"><span>LEDGER / 2024</span><span>USD</span></div><div className="my-4 flex justify-between"><span>OPERATIONS</span><span>+ 4,820.00</span></div><div className="flex justify-between"><span>ACCOUNTS</span><span>01—08</span></div></div> : <div className="text-center"><span className="display block text-[clamp(2.5rem,7vw,7rem)]">R<span className="text-[#FA5D29]">.</span>DEV</span><span className="eyebrow mt-2 block">A digital workspace</span></div>}
  </div>;
}

export function Work() {
  return <section id="work" className="page-gutter section-dark py-24 md:py-40">
    <div className="mb-10 flex flex-col justify-between gap-5 md:mb-16 md:flex-row md:items-end">
      <Reveal><p className="eyebrow">02 / Selected work</p><h2 className="display section-title mt-6">A few things<br/>made <span className="text-[#FA5D29]">real.</span></h2></Reveal>
      <p className="max-w-xs text-sm leading-relaxed text-white/55">Web, motion, and small systems built to be useful—and a little unexpected.</p>
    </div>
    <div>{projects.map(project => <article className="project-row" key={project.number}>
      <span className="project-index eyebrow pt-1">/{project.number}</span>
      <div className="project-visual group"><ProjectArtwork project={project}/><a href={project.href} target="_blank" rel="noreferrer" aria-label={`Open ${project.title}`} className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition-all hover:bg-black/30 hover:opacity-100 focus-visible:opacity-100"><span className="grid size-14 place-items-center rounded-full bg-[#FA5D29] text-black"><ArrowUpRight size={22}/></span></a></div>
      <div className="project-info pt-1 md:pt-2"><div className="flex items-center justify-between gap-3"><p className="eyebrow">{project.category}</p><span className="eyebrow">{project.year}</span></div><h3 className="display mt-5 text-3xl md:text-5xl">{project.title}</h3><p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">{project.description}</p><div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">{project.tags.map(tag => <span key={tag} className="font-mono text-[10px] text-white/45">{tag}</span>)}</div><a href={project.href} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#FA5D29]">Explore project <ArrowUpRight size={14}/></a></div>
    </article>)}</div>
  </section>;
}
