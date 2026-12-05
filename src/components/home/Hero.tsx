"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EASE, prefersReducedMotion } from "@/components/motion/util";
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
 * Entrance: words (100 + i*60ms, blur-to-sharp) → subheadline → scan card →
 * stage. Under reduced motion everything is simply there.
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
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLAnchorElement | null>(null);
  const [phase, setPhase] = useState<ScanPhase>("idle");

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const words = Array.from(titleRef.current?.querySelectorAll<HTMLSpanElement>("[data-hw]") ?? []);
    pillRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(-8px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, delay: 40, easing: EASE, fill: "backwards" },
    );
    words.forEach((w, i) => {
      w.animate(
        [
          { opacity: 0, transform: "translateY(18px)", filter: "blur(8px)" },
          { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
        ],
        { duration: 550, delay: 100 + i * 60, easing: EASE, fill: "backwards" },
      );
    });
    const end = 100 + words.length * 60 + 200;
    subRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(16px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 500, delay: end, easing: EASE, fill: "backwards" },
    );
    cardRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(22px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 600, delay: end + 120, easing: EASE, fill: "backwards" },
    );
    stageRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(26px) scale(0.97)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 900, delay: end + 40, easing: EASE, fill: "backwards" },
    );
  }, []);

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
          <Link ref={pillRef} href="/sample-audit" className="hx-announce">
            <span className="hx-new">New</span>
            <span>See why AI picks your competitors</span>
            <span aria-hidden="true" className="hx-arrow">
              →
            </span>
          </Link>
          <h1 ref={titleRef} id="hero-title" className="hx-title">
            <span data-hw>Be</span> <span data-hw>the</span>{" "}
            <span data-hw className="gradient-text">
              answer
            </span>
            <br />
            <span data-hw>AI</span> <span data-hw>gives.</span>
          </h1>
          <p ref={subRef} className="hx-sub">
            When buyers ask ChatGPT, Gemini, Claude or Grok who to choose, make sure they hear your name, not a
            competitor’s.
          </p>
        </div>

        <div ref={cardRef} id="scan" className="hx-scan">
          <ScanCard connected={connected} emailOn={emailOn} freeNames={freeNames} onPhase={setPhase} />
        </div>

        <div ref={stageRef} className="hx-stage">
          {!scanning && <AnswerStage />}
        </div>
      </div>
    </section>
  );
}
