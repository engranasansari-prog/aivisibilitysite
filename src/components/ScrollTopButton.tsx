"use client";

import type { ReactNode } from "react";
import { prefersReducedMotion } from "./motion/util";

/** CTA-band button that scrolls back up to the hero scan card. */
export default function ScrollTopButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      style={{ padding: "17px 32px", fontSize: 16, boxShadow: "0 10px 40px -12px var(--accent)" }}
      onClick={() => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }}
    >
      {children}
    </button>
  );
}
