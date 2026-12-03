"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { observeReveal } from "./observer";
import { prefersReducedMotion } from "./util";

/**
 * The brand gesture: a highlighter stroke that sweeps under a word as its
 * heading scrolls into view.
 *
 * It is the product's own idea made visible - being named in an answer is
 * exactly a highlighter going across your brand - so it is worth spending
 * the one piece of decoration the page has on it.
 *
 * Under reduced motion the stroke is simply present from the start; the
 * emphasis is information, so it is never withheld.
 */
export default function Mark({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add("swept");
      return;
    }
    return observeReveal(el, () => el.classList.add("swept"));
  }, []);

  return (
    <span ref={ref} className="mark-sweep">
      {children}
    </span>
  );
}
