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
  /** Where the element travels in from. Default "up". */
  from?: "up" | "left" | "right" | "scale";
  /** Extra delay in ms, for hand-tuned sequences. */
  delay?: number;
  children?: ReactNode;
};

/**
 * Scroll-triggered reveal (the prototype's [data-reveal]).
 *
 * The travel is deliberately longer than the usual 8-12px: a move that small
 * reads as a rendering hiccup rather than as motion. 28px plus a hair of scale
 * is the point where the eye registers "this arrived" without the page feeling
 * like it is sliding around.
 *
 * Content stays visible when JS is off or reduced motion is preferred - the
 * hidden state is only applied from JS right before motion can run.
 */
export default function Reveal({
  as = "div",
  className,
  style,
  id,
  from = "up",
  delay = 0,
  children,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const start =
      from === "left"
        ? "translate3d(-34px,0,0)"
        : from === "right"
          ? "translate3d(34px,0,0)"
          : from === "scale"
            ? "scale(0.94)"
            : "translate3d(0,28px,0) scale(0.985)";
    el.style.opacity = "0";
    const cancel = observeReveal(el, () => {
      el.style.opacity = "";
      el.animate(
        [
          { opacity: 0, transform: start },
          { opacity: 1, transform: "none" },
        ],
        { duration: 760, delay, easing: EASE, fill: "backwards" },
      );
    });
    return () => {
      cancel();
      el.style.opacity = "";
    };
  }, [from, delay]);

  const Tag = as as "div";
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={style} id={id}>
      {children}
    </Tag>
  );
}
