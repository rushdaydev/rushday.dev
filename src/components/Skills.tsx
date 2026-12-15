"use client";

import { useRef } from "react";
import { skills } from "@/lib/content";
import { Reveal } from "@/components/Reveal";
import { SkillRow } from "@/components/skills/SkillRow";
import { useSkillsAnimation } from "@/components/skills/hooks/useSkillsAnimation";
import { useSkillsInteractions } from "@/components/skills/hooks/useSkillsInteractions";

export function Skills() {
  const root = useRef<HTMLElement>(null);
  const activeId = useSkillsInteractions(root);

  useSkillsAnimation(root);

  return (
    <section
      id="capabilities"
      ref={root}
      className="section-light page-gutter py-24 md:py-36"
    >
      <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16 lg:gap-20">
        <Reveal
          className="skills-heading"
          start="top 78%"
          duration={0.55}
          y={18}
        >
          <p className="eyebrow">04 / Capabilities</p>
          <h2 className="display section-title mt-7">
            The
            <br />
            right
            <br />
            <span className="text-accent-ink">tools.</span>
          </h2>
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-ink/60 md:mt-8">
            I choose tools to suit the work, from building web applications to
            adding motion and developing visual ideas.
          </p>
        </Reveal>
        <div className="skills-list" role="group" aria-label="Skills and tools">
          {skills.map((skill) => (
            <SkillRow
              key={skill.id}
              skill={skill}
              active={activeId === skill.id}
            />
          ))}
          <span
            className="skill-divider block border-t border-ink/25"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
