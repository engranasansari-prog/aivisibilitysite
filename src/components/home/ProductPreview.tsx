"use client";

import { useEffect, useRef, useState } from "react";
import { observeReveal } from "@/components/motion/observer";
import { prefersReducedMotion } from "@/components/motion/util";

/** Visibility score over the first six months of work. */
const TREND = [28, 34, 41, 47, 52, 61, 66, 71];

const ASSISTANTS = [
  { name: "ChatGPT", value: 82 },
  { name: "Perplexity", value: 74 },
  { name: "Gemini", value: 61 },
  { name: "Claude", value: 58 },
];

const W = 520;
const H = 150;

/** Builds a smooth-ish path plus its closed area twin. */
function buildPaths(values: number[]) {
  const min = Math.min(...values) - 6;
  const max = Math.max(...values) + 6;
  const x = (i: number) => (i / (values.length - 1)) * W;
  const y = (v: number) => H - ((v - min) / (max - min)) * H;
  const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  return { line, area, lastX: x(values.length - 1), lastY: y(values[values.length - 1]) };
}

/**
 * A product-true preview of the SeenVia dashboard: the visibility score
 * climbing over six months, with the per-assistant breakdown underneath.
 *
 * Deliberately built from SVG + CSS rather than a screenshot or GIF — it
 * stays crisp at any size, themes with the accent colour, weighs a few KB,
 * and animates without shipping a video.
 */
export default function ProductPreview() {
  const ref = useRef<HTMLDivElement | null>(null);
  // Reduced-motion viewers get the finished state immediately; everyone else
  // gets it when the panel scrolls into view.
  const [shown, setShown] = useState(() => prefersReducedMotion());
  const { line, area, lastX, lastY } = buildPaths(TREND);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    return observeReveal(el, () => setShown(true));
  }, []);

  return (
    <div ref={ref} className="product-window">
      {/* window chrome */}
      <div className="product-chrome">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="product-url">seenvia.ai / dashboard</span>
        <span className="product-live">
          <i /> Live
        </span>
      </div>

      <div className="product-body">
        {/* score + trend */}
        <div className="product-score">
          <div>
            <div className="product-label">Visibility score</div>
            <div className="product-figure">
              <span>{shown ? 71 : 28}</span>
              <span className="product-outof">/100</span>
            </div>
            <div className="product-delta">▲ 43 points in 6 months</div>
          </div>
          <svg
            className="product-chart"
            /* padded so the end marker is not clipped by the viewBox edge */
            viewBox={`-4 -10 ${W + 12} ${H + 14}`}
            preserveAspectRatio="none"
            aria-label="Visibility score rising from 28 to 71 over six months"
            role="img"
          >
            <defs>
              <linearGradient id="sv-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--data-1)" stopOpacity="0.14" />
                <stop offset="100%" stopColor="var(--data-1)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Gridlines first: without a floor and a couple of rules the
                area fill reads as a stray grey rectangle rather than a chart. */}
            {[0.25, 0.5, 0.75, 1].map((f) => (
              <line
                key={f}
                x1="0"
                x2={W}
                y1={H * f}
                y2={H * f}
                stroke="var(--border)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path d={area} fill="url(#sv-fill)" className={shown ? "area shown" : "area"} />
            <path
              d={line}
              fill="none"
              stroke="var(--data-1)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={shown ? "line shown" : "line"}
            />
            <circle
              cx={lastX}
              cy={lastY}
              r="5.5"
              fill="var(--data-you)"
              stroke="var(--data-1)"
              strokeWidth="2"
              className={shown ? "tip shown" : "tip"}
            />
          </svg>
        </div>

        {/* per-assistant breakdown */}
        <div className="product-rows">
          {ASSISTANTS.map((a, i) => (
            <div key={a.name} className="product-row">
              <span className="product-row-name">{a.name}</span>
              <span className="product-track">
                <span
                  className={shown ? "product-fill shown" : "product-fill"}
                  style={{ width: `${a.value}%`, transitionDelay: `${i * 90}ms` }}
                />
              </span>
              <span className="product-pct">{a.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
