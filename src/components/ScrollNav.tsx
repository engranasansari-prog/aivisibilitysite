"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion/util";

/** Room for the fixed header, so a section never lands underneath it. */
const HEADER_OFFSET = 88;

/**
 * The page's top-level blocks: main's children, descending through any
 * single-child wrappers first. Pages here are built from plain divs rather
 * than <section>s, so this reads the structure instead of relying on markup.
 */
function blockTops(): number[] {
  let root: Element | null = document.getElementById("main");
  while (root && root.children.length === 1) root = root.children[0];
  const blocks = [...Array.from(root?.children ?? []), document.querySelector("footer")];
  const y = window.scrollY;
  return blocks
    // Thin strips (a ticker, a divider) are not destinations.
    .filter((el): el is HTMLElement => el instanceof HTMLElement && el.offsetHeight > 160)
    .map((el) => el.getBoundingClientRect().top + y - HEADER_OFFSET);
}

/**
 * Floating up / down controls, bottom-right on every page.
 *
 * Down snaps to the start of the next block when one begins within about a
 * screen and a quarter, and otherwise moves one screen — so it never skips
 * content. Up goes
 * to the top. Each appears only when it has somewhere to go, they keep fixed
 * slots so neither jumps around, and motion respects reduced-motion settings.
 */
export default function ScrollNav() {
  const [canUp, setCanUp] = useState(false);
  const [canDown, setCanDown] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setCanUp(y > 480);
      setCanDown(max > 240 && y < max - 120);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Page height changes after load — images, accordions, a scan result.
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const behavior = (): ScrollBehavior => (prefersReducedMotion() ? "auto" : "smooth");

  const down = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    // The next section that is a real step away (not a 200px nudge), if it
    // starts within about a screen; otherwise one screen, so nothing is skipped.
    const next = blockTops()
      .filter((t) => t > y + vh * 0.3)
      .sort((a, b) => a - b)[0];
    const top = next !== undefined && next - y <= vh * 1.25 ? next : y + vh * 0.85;
    window.scrollTo({ top, behavior: behavior() });
  };

  return (
    <div className="scroll-nav">
      <button
        type="button"
        aria-label="Back to top"
        title="Back to top"
        data-show={canUp}
        tabIndex={canUp ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: behavior() })}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Scroll down to the next section"
        title="Next section"
        data-show={canDown}
        tabIndex={canDown ? 0 : -1}
        onClick={down}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
      </button>
    </div>
  );
}
