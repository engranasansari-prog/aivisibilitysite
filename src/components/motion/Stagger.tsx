"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, JSX, ReactNode } from "react";
import { observeReveal } from "./observer";
import { EASE, prefersReducedMotion } from "./util";

type StaggerProps = {
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  style?: CSSProperties;
  /** Gap between each child's start, in ms. Default 90. */
  step?: number;
  children?: ReactNode;
};

/**
 * Scroll-triggered stagger (the prototype's [data-stagger]): direct children
 * rise in sequence once the container scrolls into view.
 *
 * The cascade is what makes a grid feel composed rather than dumped - the eye
 * follows one card to the next instead of taking the whole block at once.
 */
export default function Stagger({
  as = "div",
  className,
  style,
  step = 90,
  children,
}: StaggerProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const kids = Array.from(el.children) as HTMLElement[];
    kids.forEach((c) => {
      c.style.opacity = "0";
    });
    const cancel = observeReveal(el, () => {
      kids.forEach((c, i) => {
        c.style.opacity = "";
        c.animate(
          [
            { opacity: 0, transform: "translate3d(0,26px,0) scale(0.985)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 720, delay: i * step, easing: EASE, fill: "backwards" },
        );
      });
    });
    return () => {
      cancel();
      kids.forEach((c) => {
        c.style.opacity = "";
      });
    };
  }, [step]);

  const Tag = as as "div";
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={style}>
      {children}
    </Tag>
  );
}
