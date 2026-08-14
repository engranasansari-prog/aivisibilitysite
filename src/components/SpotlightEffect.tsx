"use client";

import { useEffect } from "react";

/**
 * One delegated pointer listener that feeds every `.card` its cursor position
 * as --spot-x/--spot-y, powering the CSS spotlight highlight. Renders nothing.
 */
export default function SpotlightEffect() {
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return; // touch devices
    let raf = 0;
    let lastEvent: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      const e = lastEvent;
      if (!e) return;
      const card = (e.target as Element | null)?.closest?.(".card") as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${(((e.clientX - r.left) / r.width) * 100).toFixed(2)}%`);
      card.style.setProperty("--spot-y", `${(((e.clientY - r.top) / r.height) * 100).toFixed(2)}%`);
    };
    const onMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
