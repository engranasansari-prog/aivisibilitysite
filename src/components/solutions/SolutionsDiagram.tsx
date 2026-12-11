"use client";

import { useEffect, useRef } from "react";
import { observeReveal } from "@/components/motion/observer";
import { prefersReducedMotion } from "@/components/motion/util";
import { viaSvg } from "@/lib/via";

/**
 * Five kinds of small business, one answer.
 *
 * The page is a grid of text cards and nothing else, which is a lot to ask
 * of a visitor deciding whether any of it is about them. This says the whole
 * argument before a word is read: a shop, a store, an app, a clinic and an
 * agency all funnel into a single answer, and only one brand in it is lit.
 *
 * Drawn by hand as vector against the design tokens rather than shipped as a
 * raster: it stays sharp on any display, it is about two kilobytes, it
 * follows the theme instead of being baked at one colour — and the lines can
 * draw themselves in, which a flat image cannot.
 */

const BUSINESSES = [
  { x: 150, label: "shop", name: "Local" },
  { x: 348, label: "store", name: "Online shops" },
  { x: 545, label: "app", name: "Software" },
  { x: 742, label: "practice", name: "Practices" },
  { x: 940, label: "agency", name: "Agencies" },
];

// Via, holding up the answer with its highlighter — the brand in the picture.
const VIA = viaSvg("celebrate").inner;

const BASE = 556;
const JOIN = { x: 545, y: 214 };

export default function SolutionsDiagram() {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const paths = Array.from(el.querySelectorAll<SVGPathElement>("[data-wire]"));
    const marks = Array.from(el.querySelectorAll<SVGElement>("[data-pop]"));

    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });
    marks.forEach((m) => {
      m.style.opacity = "0";
    });

    return observeReveal(el, () => {
      paths.forEach((p, i) => {
        const len = p.getTotalLength();
        p.style.strokeDashoffset = "0";
        p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
          duration: 900,
          delay: 120 + i * 110,
          easing: "cubic-bezier(0.22,1,0.36,1)",
          fill: "backwards",
        });
      });
      marks.forEach((m, i) => {
        m.style.opacity = "";
        m.animate(
          [
            { opacity: 0, transform: "scale(0.6)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          {
            duration: 520,
            delay: 760 + i * 90,
            easing: "cubic-bezier(0.34,1.56,0.64,1)",
            fill: "backwards",
          },
        );
      });
    });
  }, []);

  return (
    <svg
      ref={ref}
      className="sol-diagram"
      viewBox="0 0 1088 608"
      role="img"
      aria-label="Five kinds of small business — a local shop, an online store, a software product, a clinic and an agency — all feeding into a single AI answer, in which one brand is named and highlighted by our mascot, a speech bubble with a highlighter."
    >
      {/* the answer the assistant gives */}
      <rect
        x="322"
        y="68"
        width="446"
        height="144"
        rx="34"
        fill="var(--surface-1)"
        stroke="var(--fg)"
        strokeWidth="3"
      />
      <rect data-pop x="360" y="116" width="112" height="48" rx="24" fill="var(--data-track)" stroke="var(--data-3)" strokeWidth="2" />
      <rect
        data-pop
        x="489"
        y="114"
        width="112"
        height="52"
        rx="26"
        fill="var(--accent)"
        stroke="var(--fg)"
        strokeWidth="3"
      />
      <rect data-pop x="618" y="116" width="112" height="48" rx="24" fill="var(--data-track)" stroke="var(--data-3)" strokeWidth="2" />

      {/* wires from each business up into the answer */}
      {BUSINESSES.map((b) => (
        <path
          key={b.label}
          data-wire
          d={`M${b.x} ${BASE - 70} C ${b.x} ${BASE - 190}, ${JOIN.x} ${JOIN.y + 150}, ${JOIN.x} ${JOIN.y}`}
          fill="none"
          stroke="var(--data-3)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}

      {/* the businesses, drawn like the trade drawings: ink lines, white
          fills, one lime detail each */}
      <g fill="var(--surface-1)" stroke="var(--fg)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        {/* local shop — awning */}
        <rect x="76" y="476" width="148" height="80" rx="8" />
        <rect x="128" y="508" width="44" height="48" rx="6" />
        <path d="M64 486 L84 440 H216 L236 486 Z" fill="var(--accent)" />
        {/* online store — bag */}
        <path d="M296 466 H400 L418 556 H278 Z" />
        <path d="M318 466 V450 a30 30 0 0 1 60 0 V466" fill="none" />
        <circle cx="348" cy="512" r="12" fill="var(--accent)" />
        {/* software — application window */}
        <rect x="461" y="444" width="168" height="112" rx="16" />
        <path d="M461 474 H629" fill="none" />
        <rect x="484" y="494" width="68" height="14" rx="7" fill="var(--accent)" />
        <path d="M484 528 H596" fill="none" />
        {/* practice — a clinic with a cross */}
        <rect x="686" y="420" width="118" height="136" rx="12" />
        <path d="M733 446 h24 v18 h18 v24 h-18 v18 h-24 v-18 h-18 v-24 h18 z" fill="var(--accent)" />
        <rect x="726" y="522" width="38" height="34" rx="6" />
        {/* agency — a cluster */}
        <circle cx="948" cy="458" r="42" fill="var(--accent)" />
        <circle cx="906" cy="522" r="42" />
        <circle cx="990" cy="522" r="42" />
      </g>

      <line x1="36" y1="560" x2="1052" y2="560" stroke="var(--fg)" strokeWidth="3" strokeLinecap="round" />

      {BUSINESSES.map((b) => (
        <text key={b.name} x={b.x} y="596" textAnchor="middle" className="sol-label">
          {b.name}
        </text>
      ))}

      <svg x="724" y="-18" width="136" height="136" viewBox="0 0 240 240" className="via via-anim" dangerouslySetInnerHTML={{ __html: VIA }} />
    </svg>
  );
}
