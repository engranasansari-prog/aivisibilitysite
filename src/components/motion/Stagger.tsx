"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, JSX, ReactNode } from "react";
import { observeReveal } from "./observer";
import { EASE, prefersReducedMotion } from "./util";

type StaggerProps = {
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Scroll-triggered stagger (the prototype's [data-stagger]): direct children
 * fade-up 80ms apart, 600ms each, once the container scrolls into view.
 */
export default function Stagger({ as = "div", className, style, children }: StaggerProps) {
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
            { opacity: 0, transform: "translateY(20px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 600, delay: i * 80, easing: EASE, fill: "backwards" },
        );
      });
    });
    return () => {
      cancel();
      kids.forEach((c) => {
        c.style.opacity = "";
      });
    };
  }, []);

  const Tag = as as "div";
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={style}>
      {children}
    </Tag>
  );
}
