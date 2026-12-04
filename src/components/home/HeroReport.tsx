"use client";

import { useEffect, useState } from "react";
import CountUp from "@/components/motion/CountUp";
import { prefersReducedMotion } from "@/components/motion/util";

/**
 * The hero banner: the product itself — a finished report — rather than a
 * description of it.
 *
 * It is an example and says so twice: the label reads "Example report" and
 * the business is literally "yourbrand.com", so nobody can mistake it for a
 * live measurement on a site whose whole position is that it only reports
 * what it measured. The quote cycles between assistants the way a real report
 * reads; under reduced motion it stays on the first one.
 */

const ROWS = [
  { name: "ChatGPT", label: "Cited #1", named: true, rate: 100 },
  { name: "Google Gemini", label: "Not mentioned", named: false, rate: 0 },
  { name: "Claude", label: "Cited #2", named: true, rate: 67 },
  { name: "Grok", label: "Mentioned", named: true, rate: 33 },
];

const QUOTES = [
  { who: "ChatGPT", text: "For a team that size, most people land on Your Brand — it’s the quickest to set up." },
  { who: "Claude", text: "Your Brand and Linear are both solid picks; Your Brand is simpler for small teams." },
  { who: "Grok", text: "Popular options include Asana, Your Brand and Monday.com." },
  { who: "Google Gemini", text: "Named Asana, Linear and Monday.com — not Your Brand.", miss: true },
];

const SCORE = 72;
const RING = 2 * Math.PI * 34;

export default function HeroReport() {
  const [i, setI] = useState(0);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    // Let the bars and ring draw in after the entrance animation lands.
    const t = setTimeout(() => setDrawn(true), reduced ? 0 : 900);
    if (reduced) return () => clearTimeout(t);
    const cycle = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 3800);
    return () => {
      clearTimeout(t);
      clearInterval(cycle);
    };
  }, []);

  const q = QUOTES[i];

  return (
    <div className="hr-card" data-drawn={drawn}>
      <div className="hr-head">
        <span className="hr-label">
          <span className="hr-dot" aria-hidden="true" />
          Example report
        </span>
        <span className="hr-domain">yourbrand.com</span>
      </div>

      <div className="hr-score">
        <div>
          <div className="hr-score-num">
            <CountUp value={SCORE} />
            <span>/100</span>
          </div>
          <div className="hr-score-sub">
            <span className="hr-pill">Moderate</span> Named by 3 of 4 assistants
          </div>
        </div>
        <svg className="hr-ring" width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
          <circle cx="42" cy="42" r="34" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <circle
            cx="42"
            cy="42"
            r="34"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={RING}
            strokeDashoffset={drawn ? RING * (1 - SCORE / 100) : RING}
            transform="rotate(-90 42 42)"
            className="hr-ring-arc"
          />
        </svg>
      </div>

      <ul className="hr-rows">
        {ROWS.map((r) => (
          <li key={r.name} className={q.who === r.name ? "hr-row is-active" : "hr-row"}>
            <span className="hr-name">{r.name}</span>
            <span className="hr-bar" aria-hidden="true">
              <span style={{ width: drawn ? `${Math.max(r.rate, 3)}%` : "0%" }} className={r.named ? "" : "is-miss"} />
            </span>
            <span className={r.named ? "hr-badge" : "hr-badge is-miss"}>{r.label}</span>
          </li>
        ))}
      </ul>

      <figure className="hr-quote" aria-live="off">
        <blockquote key={i} className={q.miss ? "is-miss" : ""}>
          {q.miss ? q.text : `“${q.text}”`}
        </blockquote>
        <figcaption>
          <span className="live-who">{q.who}</span> · asked “best project management tool for a small team”
        </figcaption>
      </figure>

      <div className="hr-fix">
        <span className="hr-fix-num" aria-hidden="true">
          1
        </span>
        <span>
          <span className="hr-fix-label">What to fix first</span>
          Get into Google Gemini’s answers
        </span>
      </div>
    </div>
  );
}
