"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/components/motion/util";
import ScanCard, { type ScanPhase } from "@/components/home/ScanCard";

/**
 * The first screen of an industry page: the trade's headline on the left and
 * the real free scan on the right, so an owner who recognises their trade can
 * check their own business without leaving the page.
 *
 * Same behaviour as the homepage hero: once a scan starts, the headline steps
 * aside and the card takes the full width, because a result needs the room.
 * The copy is passed in from the server page, so the headline and lede are in
 * the HTML for search engines and assistants either way.
 */
export default function TradeHero({
  copy,
  connected,
  emailOn,
  freeNames,
}: {
  copy: ReactNode;
  connected: number;
  emailOn: boolean;
  freeNames: string[];
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<ScanPhase>("idle");
  const scanning = phase !== "idle";

  useEffect(() => {
    if (!scanning) return;
    const top = cardRef.current?.getBoundingClientRect().top;
    if (top === undefined || (top >= 90 && top <= 260)) return;
    window.scrollTo({ top: Math.max(0, window.scrollY + top - 110), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [scanning]);

  return (
    <section className="tr-hero" data-scan={scanning ? "on" : undefined} aria-labelledby="trade-title">
      <div className="tr-layout">
        <div className="tr-copy">{copy}</div>
        <div ref={cardRef} id="scan" className="hx-scan tr-scan">
          <ScanCard connected={connected} emailOn={emailOn} freeNames={freeNames} onPhase={setPhase} />
        </div>
      </div>
    </section>
  );
}
