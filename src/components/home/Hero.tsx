"use client";

import { useEffect, useRef } from "react";
import Eyebrow from "@/components/motion/Eyebrow";
import { EASE, prefersReducedMotion } from "@/components/motion/util";
import { PLATFORM_CHIPS } from "@/lib/content";
import ScanCard from "./ScanCard";
import HeroReport from "./HeroReport";
import Via from "@/components/via/Via";

/**
 * Home hero with the staggered entrance sequence:
 * words (100 + i*60ms, blur-to-sharp) → subheadline → scan card → chips.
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
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const words = Array.from(
      titleRef.current?.querySelectorAll<HTMLSpanElement>("[data-hw]") ?? [],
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
    const end = 100 + words.length * 60 + 260;
    subRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(16px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 500, delay: end, easing: EASE, fill: "backwards" },
    );
    panelRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(22px) scale(0.985)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 700, delay: end + 60, easing: EASE, fill: "backwards" },
    );
    cardRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(26px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 600, delay: end + 150, easing: EASE, fill: "backwards" },
    );
    chipsRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 500,
      delay: end + 320,
      easing: EASE,
      fill: "backwards",
    });
  }, []);

  return (
    <div className="hero-pad" style={{ position: "relative", overflow: "hidden" }}>
      {/* grid lines with radial mask */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(21,23,28,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(21,23,28,0.045) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 75% 55% at 50% 0%, #000 35%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 55% at 50% 0%, #000 35%, transparent 78%)",
        }}
      />
      {/* aurora glow blobs — the main one pulses, two satellites drift */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -220,
          left: "50%",
          transform: "translateX(-50%)",
          width: 1180,
          height: 620,
          background:
            "radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-soft) 46%, transparent), transparent 68%)",
          filter: "blur(44px)",
          animation: "cig-glow 5s ease-in-out infinite, cig-drift-a 26s ease-in-out infinite",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -80,
          right: "-8%",
          width: 620,
          height: 480,
          background:
            "radial-gradient(ellipse at center, rgba(94,234,212,0.22), transparent 66%)",
          filter: "blur(52px)",
          animation: "cig-drift-b 34s ease-in-out infinite",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 140,
          left: "-10%",
          width: 560,
          height: 440,
          background:
            "radial-gradient(ellipse at center, rgba(167,139,250,0.18), transparent 66%)",
          filter: "blur(52px)",
          animation: "cig-drift-b 40s ease-in-out infinite reverse",
        }}
      />
      <div className="hero-grid">
        <div className="hero-copy">
        <Eyebrow>AI SEO · AEO · GEO · LOCAL</Eyebrow>
        <h1
          ref={titleRef}
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(48px,7.4vw,92px)",
            lineHeight: 0.97,
            letterSpacing: "-0.04em",
            margin: "26px 0 0",
            textWrap: "balance",
            color: "var(--fg)",
          }}
        >
          <span data-hw style={{ display: "inline-block" }}>
            Be
          </span>{" "}
          <span data-hw style={{ display: "inline-block" }}>
            the
          </span>{" "}
          <span data-hw className="gradient-text" style={{ display: "inline-block" }}>
            answer
          </span>
          <br />
          <span data-hw style={{ display: "inline-block" }}>
            AI
          </span>{" "}
          <span data-hw style={{ display: "inline-block" }}>
            gives.
          </span>
        </h1>
        <p
          ref={subRef}
          style={{
            fontSize: "clamp(17px,1.5vw,20px)",
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "46ch",
            margin: "26px auto 0",
            textWrap: "pretty",
          }}
        >
          When customers ask ChatGPT, Gemini, Claude or Grok for a recommendation,
          make sure they hear your name — not your competitor’s.
        </p>
        </div>
        <div ref={panelRef} className="hero-panel">
          <div className="hr-wrap">
            <Via pose="wave" size={118} className="hr-via" />
            <HeroReport />
          </div>
        </div>
      </div>

      <div
        ref={cardRef}
        id="scan"
        style={{
          position: "relative",
          scrollMarginTop: 110,
          maxWidth: 860,
          margin: "48px auto 0",
          background: "var(--surface-1)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid var(--border-soft)",
          borderRadius: 24,
          padding: 28,
          boxShadow:
            "var(--shadow-xl)",
        }}
      >
        <ScanCard connected={connected} emailOn={emailOn} freeNames={freeNames} />
      </div>

      <div
        ref={chipsRef}
        style={{
          position: "relative",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 10,
          maxWidth: 860,
          margin: "30px auto 0",
        }}
      >
        {PLATFORM_CHIPS.map((name) => (
          <span
            key={name}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              border: "1px solid var(--border)",
              borderRadius: 999,
              padding: "9px 16px",
              fontWeight: 600,
              fontSize: 13.5,
              background: "var(--surface-1)",
              color: "var(--body-muted)",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "var(--accent)",
                flex: "none",
              }}
            />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
