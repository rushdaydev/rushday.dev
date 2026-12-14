import { type ReactNode } from "react";

type LineTone = "default" | "accent" | "accent-ink";

type LineMaskProps = {
  children: ReactNode;
  tone?: LineTone;
  animationTarget?: string;
};

export function LineMask({
  children,
  tone = "default",
  animationTarget,
}: LineMaskProps) {
  const className =
    tone === "default" ? "line-mask" : `line-mask line-mask--${tone}`;
  const toneClass =
    tone === "accent"
      ? "text-accent"
      : tone === "accent-ink"
        ? "text-accent-ink"
        : "";

  return (
    <span className={className}>
      <span
        className={`line-mask__inner ${toneClass}`}
        data-gsap={animationTarget}
      >
        {children}
      </span>
    </span>
  );
}
