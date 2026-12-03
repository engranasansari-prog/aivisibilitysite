"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { observeReveal } from "./observer";
import { prefersReducedMotion } from "./util";

/**
 * A hairline that draws itself left-to-right as it arrives, giving the page
 * a beat between sections instead of only more whitespace.
 */
export default function Rule({ style }: { style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add("shown");
      return;
    }
    return observeReveal(el, () => el.classList.add("shown"));
  }, []);

  return <div ref={ref} className="rule-draw" aria-hidden="true" style={style} />;
}
