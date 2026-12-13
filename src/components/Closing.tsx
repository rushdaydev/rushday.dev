import { ArrowUpRight } from "lucide-react";
import { skills, profile } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

export function Capabilities() {
  return <section id="capabilities" className="section-light page-gutter py-24 md:py-36">
    <div className="grid gap-12 md:grid-cols-[.8fr_1.2fr] md:gap-20">
      <Reveal><p className="eyebrow !text-[#777]">04 / Capabilities</p><h2 className="display section-title mt-7">The<br/>right<br/><span className="text-[#FA5D29]">tools.</span></h2><p className="mt-8 max-w-sm text-sm leading-relaxed text-black/60">Technology is a means, not a headline. I choose the smallest set of tools that gets the experience right.</p></Reveal>
      <div>{skills.map((skill,index) => <Reveal key={skill.group} delay={index*.06}><div className="grid grid-cols-[4.5rem_1fr] gap-5 border-t border-black/25 py-6 md:grid-cols-[8rem_1fr] md:py-8"><span className="eyebrow !text-[#777]">0{index+1}</span><div><h3 className="display text-2xl md:text-4xl">{skill.group}</h3><p className="mt-3 text-sm leading-relaxed text-black/60 md:text-base">{skill.items}</p></div></div></Reveal>)}</div>
    </div>
  </section>;
}

export function Contact() {
  return <section id="contact" className="page-gutter section-dark pb-8 pt-24 md:pt-36">
    <Reveal><p className="eyebrow">05 / Have something in mind?</p><h2 className="display mt-8 text-[clamp(3.5rem,12vw,11rem)]">Let’s make<br/>it <span className="text-[#FA5D29]">matter.</span></h2></Reveal>
    <div className="mt-10 flex flex-col justify-between gap-8 border-t border-white/20 py-6 md:mt-14 md:flex-row md:items-end"><div><a href={`mailto:${profile.email}`} className="group inline-flex min-h-12 items-center gap-3 border-b border-white/30 pb-2 text-lg transition-colors hover:border-[#FA5D29] hover:text-[#FA5D29] md:text-2xl">{profile.email}<ArrowUpRight size={20} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"/></a><div className="mt-5 flex gap-6 font-mono text-[10px] uppercase tracking-widest text-white/50"><a className="min-h-11 inline-flex items-center hover:text-white" href={profile.github} target="_blank" rel="noreferrer">GitHub</a><a className="min-h-11 inline-flex items-center hover:text-white" href={profile.fiverr} target="_blank" rel="noreferrer">Fiverr</a></div></div><a href="#top" className="min-h-11 self-start font-mono text-[10px] uppercase tracking-widest text-white/50 transition-colors hover:text-[#FA5D29] md:self-auto">Back to top ↑</a></div>
    <footer className="flex flex-col justify-between gap-3 border-t border-white/10 py-5 font-mono text-[9px] uppercase tracking-widest text-white/35 sm:flex-row"><span>© 2026 Rusydi Ahmad Azwari</span><span>Designed with intention / Built with care</span><span>{profile.location}</span></footer>
  </section>;
}
