"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/**
 * Runs the CSS loops inside it only while it is on screen: `data-play` is
 * "on" in view and "off" out of it, and globals.css pauses every animation
 * under `[data-play="off"]`. Each time it comes back into view every loop
 * inside restarts from its first frame, so the story is told from the top.
 *
 * The loops' resting state, shown under reduced motion and before
 * JavaScript, is the finished picture, so nothing depends on this running.
 */
export default function PlayInView({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    el.dataset.play = "off";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && el.dataset.play !== "on") {
          // Restart every loop from its first frame as it comes into view.
          for (const a of el.getAnimations({ subtree: true })) {
            if (a instanceof CSSAnimation) a.currentTime = 0;
          }
          el.dataset.play = "on";
        } else if (!entry.isIntersecting) {
          el.dataset.play = "off";
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
