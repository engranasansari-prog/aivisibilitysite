"use client";

import type { CSSProperties, ReactNode } from "react";
import { prefersReducedMotion } from "./motion/util";

/** CTA-band button that scrolls back up to the hero scan card. */
export default function ScrollTopButton({
  className,
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      style={{ padding: "17px 32px", fontSize: 16, boxShadow: "var(--shadow-lg)", ...style }}
      onClick={() => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }}
    >
      {children}
    </button>
  );
}
