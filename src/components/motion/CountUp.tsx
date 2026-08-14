"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { observeReveal } from "./observer";
import { prefersReducedMotion } from "./util";

type CountUpProps = {
  value: number;
  suffix?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Count-up number (the prototype's [data-count]): renders the final value
 * (SSR/no-JS/reduced-motion safe), then counts 0 → value with cubic ease-out
 * over 900ms once scrolled into view. The suffix (e.g. "%") is preserved.
 */
export default function CountUp({ value, suffix = "", className, style }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const cancel = observeReveal(el, () => {
      const t0 = performance.now();
      const dur = 900;
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(value * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    return () => {
      cancel();
      cancelAnimationFrame(raf);
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className={className} style={style}>
      {value}
      {suffix}
    </span>
  );
}
