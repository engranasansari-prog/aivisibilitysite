"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { observeReveal } from "./observer";
import { EASE, prefersReducedMotion } from "./util";

type EyebrowProps = {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Section eyebrow pill (the prototype's [data-eyebrow]): slides in from the
 * left on scroll-in, then its lime dot pulses forever.
 */
export default function Eyebrow({ className, style, children }: EyebrowProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    el.style.opacity = "0";
    const cancel = observeReveal(el, () => {
      el.style.opacity = "";
      el.animate(
        [
          { opacity: 0, transform: "translateX(-18px)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 500, easing: EASE, fill: "backwards" },
      );
      dotRef.current?.animate(
        [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }],
        { duration: 1800, iterations: Infinity, delay: 500 },
      );
    });
    return () => {
      cancel();
      el.style.opacity = "";
    };
  }, []);

  return (
    <div ref={ref} className={className ? `eyebrow ${className}` : "eyebrow"} style={style}>
      <span ref={dotRef} className="eyebrow-dot" />
      {children}
    </div>
  );
}
