"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { prefersReducedMotion } from "@/components/motion/util";
import ScanCard, { type ScanPhase } from "./ScanCard";
import AnswerStage from "./AnswerStage";

/**
 * The first screen. Left: what we do in one line, and the free scan itself —
 * above the fold on every screen size, because it is the one thing we want a
 * visitor to touch. Right: the answer stage, showing what "being the answer"
 * looks like across four assistants.
 *
 * Once a scan starts, the headline and the stage step aside and the scan card
 * takes the hero on its own: results need the room, and both have done their
 * job. "Run another scan" brings them back.
 *
 * No entrance animation: the headline and the scan box are simply there.
 * The old one (words blurring in, then the card) only started once the page's
 * JavaScript had loaded, which on a phone left the first screen blank, or
 * blinking, for about three seconds. The motion lives in the answer stage.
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

  // Once the hero has re-laid itself out around the scan card (this effect
  // runs after that render), bring the card just under the floating nav —
  // unless it is already there.
  useEffect(() => {
    if (!scanning) return;
    const top = cardRef.current?.getBoundingClientRect().top;
    if (top === undefined || (top >= 90 && top <= 260)) return;
    window.scrollTo({ top: Math.max(0, window.scrollY + top - 110), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [scanning]);

  return (
    <section className="hx" data-scan={scanning ? "on" : undefined} aria-labelledby="hero-title">
      <div className="hx-bg" aria-hidden="true">
        <div className="hx-grid-lines" />
        <div className="hx-glow hx-glow-a" />
        <div className="hx-glow hx-glow-b" />
        <div className="hx-glow hx-glow-c" />
        <div className="hx-grain" />
      </div>

      <div className="hx-layout">
        <div className="hx-copy">
          <Link href="/sample-audit" className="hx-announce">
            <span className="hx-new">New</span>
            <span>See why AI picks your competitors</span>
            <span aria-hidden="true" className="hx-arrow">
              →
            </span>
          </Link>
          <h1 id="hero-title" className="hx-title">
            Be the <span className="gradient-text">answer</span>
            <br />
            AI gives.
          </h1>
          <p className="hx-sub">
            When buyers ask ChatGPT, Gemini, Claude or Grok who to choose, make sure they hear your name, not a
            competitor’s.
          </p>
        </div>

        <div ref={cardRef} id="scan" className="hx-scan">
          {/* A note in the margin, in handwriting: the one bit of personality
              the dashboard tools don't have. Says nothing the card doesn't. */}
          {!scanning && (
            <span className="hand-note" aria-hidden="true">
              free · 30 sec
              <svg width="54" height="46" viewBox="0 0 54 46" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 4c14 2 30 10 36 30" />
                <path d="M33 29l9 6 4-10" />
              </svg>
            </span>
          )}
          <ScanCard connected={connected} emailOn={emailOn} freeNames={freeNames} onPhase={setPhase} />
        </div>

        <div className="hx-stage">
          {!scanning && <AnswerStage />}
        </div>
      </div>
    </section>
  );
}
