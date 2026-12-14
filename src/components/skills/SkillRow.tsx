import { skills } from "@/lib/content";

type Skill = (typeof skills)[number];

type SkillRowProps = {
  skill: Skill;
  active: boolean;
};

function SkillMark({ id }: { id: Skill["id"] }) {
  if (id === "develop") {
    return <path d="M4 4h9v9H4zM19 4h9v9h-9zM4 19h9v9H4zM19 19h9v9h-9z" />;
  }

  if (id === "engineer") {
    return <path d="M3 11h26M3 16h18M3 21h22" />;
  }

  if (id === "animate") {
    return <path d="M3 16h18M17 11l5 5-5 5" />;
  }

  if (id === "explore") {
    return (
      <>
        <circle cx="16" cy="16" r="10" />
        <path d="M16 11v5l3 2" />
      </>
    );
  }

  return <path d="M16 4l11 20H5zM16 4v20" />;
}

export function SkillRow({ skill, active }: SkillRowProps) {
  return (
    <button
      type="button"
      className="skill-row group relative grid min-h-20 w-full grid-cols-[2.75rem_minmax(0,1fr)_1.25rem] items-start gap-3 border-0 bg-transparent py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink md:min-h-24 md:grid-cols-[4rem_minmax(0,1fr)_1.5rem] md:gap-5 md:py-6"
      data-skill-row
      data-skill-id={skill.id}
      data-active={active}
      aria-expanded={active}
      aria-controls={`skill-summary-${skill.id}`}
    >
      <span
        className="skill-divider absolute inset-x-0 top-0 border-t border-ink/25"
        aria-hidden="true"
      />
      <span className="skill-number eyebrow pt-1">{skill.number}</span>
      <span className="min-w-0">
        <span className="skill-name display block text-2xl leading-tight text-dark-ink md:text-3xl lg:text-4xl">
          {skill.group}
        </span>
        <span className="skill-items mt-2 block text-sm leading-relaxed text-ink/65 md:text-base">
          {skill.items}
        </span>
        <span
          id={`skill-summary-${skill.id}`}
          className="skill-summary mt-2 block max-w-xl text-sm leading-relaxed text-ink/65"
          aria-hidden={!active}
        >
          {skill.summary}
        </span>
      </span>
      <span
        className="skill-indicator relative mt-1 font-mono text-lg leading-none text-muted"
        aria-hidden="true"
      >
        <span className="skill-glyph">{active ? "−" : "+"}</span>
        <span className="skill-mark pointer-events-none absolute inset-0 grid place-items-center">
          <svg
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <SkillMark id={skill.id} />
          </svg>
        </span>
      </span>
    </button>
  );
}
