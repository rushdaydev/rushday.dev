import { useRef, useState, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

gsap.registerPlugin(useGSAP);

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const TAP_QUERY = "(hover: none), (pointer: coarse)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const ROW_SELECTOR = "[data-skill-row]";

type SkillsScope = RefObject<HTMLElement | null>;

export function useSkillsInteractions(scope: SkillsScope) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);

  useGSAP(
    (_, contextSafe = (callback) => callback) => {
      const section = scope.current;
      const list = section?.querySelector<HTMLElement>(".skills-list");
      if (!section || !list) return;

      const rows = Array.from(
        section.querySelectorAll<HTMLElement>(ROW_SELECTOR),
      );
      const hoverQuery = window.matchMedia(HOVER_QUERY);
      const tapQuery = window.matchMedia(TAP_QUERY);
      const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
      let pointerActivatedRow: HTMLElement | null = null;
      let detachInteractions: (() => void) | null = null;

      const setActive = (id: string | null) => {
        activeIdRef.current = id;
        setActiveId(id);
      };

      const rowFromEvent = (event: Event) => {
        if (!(event.target instanceof Element)) return null;
        return event.target.closest<HTMLElement>(ROW_SELECTOR);
      };

      const isInternalTransition = (event: Event, row: HTMLElement) => {
        const related = (event as PointerEvent | FocusEvent).relatedTarget;
        return related instanceof Node && row.contains(related);
      };

      const applyState = (row: HTMLElement, active: boolean) => {
        if (reducedMotionQuery.matches) return;

        const accent = getComputedStyle(document.documentElement)
          .getPropertyValue("--accent-ink")
          .trim();
        const ink = getComputedStyle(document.documentElement)
          .getPropertyValue("--dark-ink")
          .trim();
        const content = row.querySelectorAll<HTMLElement>(
          ".skill-number, .skill-name, .skill-items",
        );
        const name = row.querySelector<HTMLElement>(".skill-name");
        const summary = row.querySelector<HTMLElement>(".skill-summary");
        const mark = row.querySelector<HTMLElement>(".skill-mark");
        const glyph = row.querySelector<HTMLElement>(".skill-glyph");

        gsap.to(content, {
          x: active ? 8 : 0,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        });
        if (name) {
          gsap.to(name, {
            color: active ? accent : ink,
            duration: 0.24,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
        if (summary) {
          gsap.to(summary, {
            autoAlpha: active ? 1 : 0,
            y: active ? 0 : 6,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
        if (mark) {
          gsap.to(mark, {
            autoAlpha: active ? 1 : 0,
            y: active ? 0 : 4,
            scale: active ? 1 : 0.96,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
        if (glyph) {
          gsap.to(glyph, {
            autoAlpha: active ? 0 : 1,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      };

      const activate = (row: HTMLElement, active: boolean) => {
        const id = row.dataset.skillId;
        if (!id) return;

        if (active) {
          const previousId = activeIdRef.current;
          setActive(id);
          if (previousId && previousId !== id) {
            const previousRow = rows.find(
              (item) => item.dataset.skillId === previousId,
            );
            if (previousRow) applyState(previousRow, false);
          }
        } else if (activeIdRef.current === id) {
          setActive(null);
        }

        applyState(row, active);
      };

      const onPointerOver = contextSafe((event: Event) => {
        if (!hoverQuery.matches) return;
        const pointerEvent = event as PointerEvent;
        if (
          pointerEvent.pointerType &&
          pointerEvent.pointerType !== "mouse" &&
          pointerEvent.pointerType !== "pen"
        ) {
          return;
        }
        const row = rowFromEvent(event);
        if (!row || isInternalTransition(event, row)) return;
        activate(row, true);
      });

      const onPointerOut = contextSafe((event: Event) => {
        if (!hoverQuery.matches) return;
        const pointerEvent = event as PointerEvent;
        if (
          pointerEvent.pointerType &&
          pointerEvent.pointerType !== "mouse" &&
          pointerEvent.pointerType !== "pen"
        ) {
          return;
        }
        const row = rowFromEvent(event);
        if (
          !row ||
          isInternalTransition(event, row) ||
          row.contains(document.activeElement)
        ) {
          return;
        }
        activate(row, false);
      });

      const onPointerDown = (event: Event) => {
        const pointerEvent = event as PointerEvent;
        pointerActivatedRow =
          pointerEvent.pointerType === "touch" ? rowFromEvent(event) : null;
      };

      const onPointerCancel = () => {
        pointerActivatedRow = null;
      };

      const onClick = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        const id = row?.dataset.skillId;
        if (!row || !id) return;

        if (event instanceof MouseEvent && event.detail === 0) {
          if (activeIdRef.current !== id) activate(row, true);
          pointerActivatedRow = null;
          return;
        }

        if (hoverQuery.matches) return;

        activate(row, activeIdRef.current !== id);
        pointerActivatedRow = null;
      });

      const onFocusIn = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        if (row && pointerActivatedRow !== row) activate(row, true);
      });

      const onFocusOut = contextSafe((event: Event) => {
        const row = rowFromEvent(event);
        if (!row || isInternalTransition(event, row)) return;

        const related = (event as FocusEvent).relatedTarget;
        if (related instanceof Element) {
          const nextRow = related.closest<HTMLElement>(ROW_SELECTOR);
          if (nextRow && nextRow !== row) {
            activate(row, false);
            return;
          }
        }
        if (related instanceof Node && list.contains(related)) return;
        if (hoverQuery.matches && row.matches(":hover")) return;
        activate(row, false);
      });

      const resetPreviewStyles = () => {
        rows.forEach((row) => {
          gsap.set(
            row.querySelectorAll<HTMLElement>(
              ".skill-summary, .skill-mark, .skill-glyph",
            ),
            { clearProps: "all" },
          );
          gsap.set(
            row.querySelectorAll<HTMLElement>(
              ".skill-number, .skill-name, .skill-items",
            ),
            { clearProps: "transform, color" },
          );
        });
      };

      const preparePreview = () => {
        rows.forEach((row) => {
          const summary = row.querySelector<HTMLElement>(".skill-summary");
          const mark = row.querySelector<HTMLElement>(".skill-mark");
          const glyph = row.querySelector<HTMLElement>(".skill-glyph");
          if (summary) gsap.set(summary, { autoAlpha: 0, y: 6 });
          if (mark) gsap.set(mark, { autoAlpha: 0, y: 4, scale: 0.96 });
          if (glyph) gsap.set(glyph, { autoAlpha: 1 });
        });
      };

      const onReducedMotionChange = contextSafe(() => {
        rows.forEach((row) => {
          gsap.killTweensOf(row.querySelectorAll<HTMLElement>("*"));
        });
        resetPreviewStyles();

        if (!reducedMotionQuery.matches) {
          preparePreview();
          const activeRow = rows.find(
            (row) => row.dataset.skillId === activeIdRef.current,
          );
          if (activeRow) applyState(activeRow, true);
        }
      });

      const bindInteractions = (withHover: boolean) => {
        if (!reducedMotionQuery.matches) preparePreview();

        if (withHover) {
          list.addEventListener("pointerover", onPointerOver);
          list.addEventListener("pointerout", onPointerOut);
        } else {
          list.addEventListener("pointerdown", onPointerDown);
          list.addEventListener("pointercancel", onPointerCancel);
        }
        list.addEventListener("click", onClick);
        list.addEventListener("focusin", onFocusIn);
        list.addEventListener("focusout", onFocusOut);

        return contextSafe(() => {
          if (withHover) {
            list.removeEventListener("pointerover", onPointerOver);
            list.removeEventListener("pointerout", onPointerOut);
          } else {
            list.removeEventListener("pointerdown", onPointerDown);
            list.removeEventListener("pointercancel", onPointerCancel);
            pointerActivatedRow = null;
          }
          list.removeEventListener("click", onClick);
          list.removeEventListener("focusin", onFocusIn);
          list.removeEventListener("focusout", onFocusOut);
          resetPreviewStyles();
        });
      };

      const syncInteractions = contextSafe(() => {
        detachInteractions?.();
        detachInteractions = null;

        if (hoverQuery.matches) {
          detachInteractions = bindInteractions(true);
        } else if (tapQuery.matches) {
          detachInteractions = bindInteractions(false);
        }
      });

      syncInteractions();
      hoverQuery.addEventListener("change", syncInteractions);
      tapQuery.addEventListener("change", syncInteractions);
      reducedMotionQuery.addEventListener("change", onReducedMotionChange);

      return () => {
        hoverQuery.removeEventListener("change", syncInteractions);
        tapQuery.removeEventListener("change", syncInteractions);
        reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
        detachInteractions?.();
      };
    },
    { scope },
  );

  return activeId;
}
