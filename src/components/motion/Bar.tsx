"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { observeReveal } from "./observer";
import { EASE, prefersReducedMotion } from "./util";

type BarProps = {
  /** Fill width, in percent (0–100). */
  value: number;
  /** Adds the lime glow shadow the first bento bar has. */
  glow?: boolean;
  style?: CSSProperties;
};

/**
 * Animated horizontal bar (the prototype's [data-bar]): scaleX(0) → 1 from
 * the left, 900ms with a 120ms delay, once scrolled into view.
 */
export default function Bar({ value, glow = false, style }: BarProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    el.style.transform = "scaleX(0)";
    const cancel = observeReveal(el, () => {
      el.style.transform = "";
      el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: 900,
        delay: 120,
        easing: EASE,
        fill: "backwards",
      });
    });
    return () => {
      cancel();
      el.style.transform = "";
    };
  }, []);

  return (
    <div style={{ height: 6, background: "rgba(255,255,255,0.07)", borderRadius: 99 }}>
      <div
        ref={ref}
        style={{
          transformOrigin: "left center",
          height: 6,
          width: `${value}%`,
          background: "linear-gradient(90deg, var(--accent), var(--accent-2))",
          borderRadius: 99,
          ...(glow ? { boxShadow: "0 0 12px -2px var(--accent)" } : null),
          ...style,
        }}
      />
    </div>
  );
}
