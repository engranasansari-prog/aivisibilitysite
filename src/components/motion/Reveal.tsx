"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, JSX, ReactNode } from "react";
import { observeReveal } from "./observer";
import { EASE, prefersReducedMotion } from "./util";

type RevealProps = {
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  style?: CSSProperties;
  id?: string;
  children?: ReactNode;
};

/**
 * Scroll-triggered fade-up reveal (the prototype's [data-reveal]).
 * Content stays visible when JS is off or reduced motion is preferred —
 * the hidden state is only applied from JS right before motion can run.
 */
export default function Reveal({ as = "div", className, style, id, children }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    el.style.opacity = "0";
    const cancel = observeReveal(el, () => {
      el.style.opacity = "";
      el.animate(
        [
          { opacity: 0, transform: "translateY(20px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 550, easing: EASE, fill: "backwards" },
      );
    });
    return () => {
      cancel();
      el.style.opacity = "";
    };
  }, []);

  const Tag = as as "div";
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={style} id={id}>
      {children}
    </Tag>
  );
}
