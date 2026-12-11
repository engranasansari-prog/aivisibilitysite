"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { prefersReducedMotion } from "@/components/motion/util";
import ScanCard, { type ScanPhase } from "./ScanCard";
import HeroPhone from "./HeroPhone";

/**
 * The first screen. Left: what we do in one line, and the free scan itself,
 * above the fold on every screen size, because it is the one thing we want a
 * visitor to touch. Right: a phone showing an assistant's answer before and
 * after the fix, with Via at work beside it.
 *
 * Once a scan starts, the headline and the phone step aside and the scan card
 * takes the hero on its own: results need the room, and both have done their
 * job. "Run another scan" brings them back.
 *
 * No entrance animation: the headline and the scan box are simply there. An
 * old one only started once the page's JavaScript had loaded, which on a phone
 * left the first screen blank for about three seconds. The motion lives in
 * the phone.
 */
export default function Hero({
  connected,
  emailOn,
  freeNames,
}: {
  connected: number;
  emailOn: boolean;
  freeNames: string[];
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<ScanPhase>("idle");

  const scanning = phase !== "idle";
  // True from the moment a scan starts until it answers. Keyed on this, not
  // on `scanning`, so a second scan started from the closing box at the foot
  // of the page, while a result is still showing, also brings the card back.
  const starting = phase === "scanning";

  // Once the hero has re-laid itself out around the scan card (this effect
  // runs after that render), bring the card just under the floating nav,
  // unless it is already there.
  useEffect(() => {
    if (!starting) return;
    const top = cardRef.current?.getBoundingClientRect().top;
    if (top === undefined || (top >= 90 && top <= 260)) return;
    window.scrollTo({ top: Math.max(0, window.scrollY + top - 110), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [starting]);

  return (
    <section className="hx" data-scan={scanning ? "on" : undefined} aria-labelledby="hero-title">
      <div className="hx-layout">
        <div className="hx-copy">
          <Link href="/sample-audit" className="hx-announce">
            <span className="hx-new">New</span>
            <span>See why AI picks your competitors</span>
          </Link>
          <h1 id="hero-title" className="hx-title">
            <span className="h-line">Be the business</span> <span className="h-line">AI recommends.</span>
          </h1>
          <p className="hx-sub">
            People now ask ChatGPT, Gemini, Claude and Grok who to call. We show you whether they name you, and how to
            fix it if they don’t.
          </p>
        </div>

        <div ref={cardRef} id="scan" className="hx-scan">
          {/* A note in the margin, in handwriting: the one bit of personality
              the dashboard tools don't have. Says nothing the card doesn't. */}
          {!scanning && (
            <span className="hand-note" aria-hidden="true">
              free, 30 seconds
              <svg width="38" height="34" viewBox="0 0 54 46" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M50 6C36 6 20 14 14 34" />
                <path d="M7 26l7 9 9-5" />
              </svg>
            </span>
          )}
          <ScanCard connected={connected} emailOn={emailOn} freeNames={freeNames} onPhase={setPhase} />
        </div>

        <div className="hx-stage">{!scanning && <HeroPhone />}</div>
      </div>
    </section>
  );
}
