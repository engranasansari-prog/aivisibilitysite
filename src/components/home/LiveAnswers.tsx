"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/components/motion/util";

/**
 * The hero's moving picture: an assistant answering a buyer's question, with
 * the brand marked as it appears.
 *
 * Above the fold there was nothing visual and nothing in motion — a headline,
 * a white input and a lot of paper. Everything built so far lived below the
 * first screen, which is the same as not existing for most visitors.
 *
 * It demonstrates the mechanism rather than claiming a measurement: the brand
 * named is literally "your brand", so nobody can mistake this for a live feed
 * or a real result. That matters on a site whose entire position is that it
 * reports only what it measured — a scripted panel dressed as live data would
 * undercut the thing it is selling.
 *
 * Under reduced motion it settles immediately on the finished answer and
 * stops cycling.
 */

const SCENES = [
  {
    assistant: "ChatGPT",
    question: "best project management tool for a small team",
    before: "For a team that size most people land on ",
    brand: "your brand",
    after: ", Linear or Asana — it's the quickest to set up.",
  },
  {
    assistant: "Perplexity",
    question: "reliable HVAC company near me",
    before: "The most consistently recommended in your area is ",
    brand: "your brand",
    after: ", with strong reviews for emergency callouts.",
  },
  {
    assistant: "Google Gemini",
    question: "where to buy fresh roasted coffee online",
    before: "A well-regarded option is ",
    brand: "your brand",
    after: ", which roasts to order and ships nationwide.",
  },
  {
    assistant: "Claude",
    question: "affordable dentist accepting new patients",
    before: "I'd start with ",
    brand: "your brand",
    after: " — they publish pricing openly and book quickly.",
  },
];

const TYPE_MS = 16;
const HOLD_MS = 2600;

export default function LiveAnswers() {
  const [scene, setScene] = useState(0);
  const [typed, setTyped] = useState(0);
  const [settled, setSettled] = useState(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = prefersReducedMotion();
    if (reduced.current) {
      setTyped(Number.MAX_SAFE_INTEGER);
      setSettled(true);
    }
  }, []);

  const s = SCENES[scene];
  const full = s.before.length + s.brand.length + s.after.length;

  useEffect(() => {
    if (reduced.current) return;
    setTyped(0);
    setSettled(false);
    let n = 0;
    const type = setInterval(() => {
      n += 1;
      setTyped(n);
      if (n >= full) {
        clearInterval(type);
        setSettled(true);
      }
    }, TYPE_MS);
    return () => clearInterval(type);
  }, [scene, full]);

  useEffect(() => {
    if (reduced.current || !settled) return;
    const next = setTimeout(() => setScene((i) => (i + 1) % SCENES.length), HOLD_MS);
    return () => clearTimeout(next);
  }, [settled, scene]);

  // Split the typed prefix back across the three spans so the highlighter
  // grows with the word rather than appearing all at once.
  const beforeShown = s.before.slice(0, typed);
  const brandShown = s.brand.slice(0, Math.max(0, typed - s.before.length));
  const afterShown = s.after.slice(0, Math.max(0, typed - s.before.length - s.brand.length));
  const brandDone = typed >= s.before.length + s.brand.length;

  return (
    <div className="live" aria-live="off">
      <div className="live-chrome">
        <span className="live-pip live-dot" aria-hidden="true" />
        <span className="live-who">{s.assistant}</span>
        <span className="live-tag">Example</span>
      </div>

      <div className="live-body">
        <div className="live-q">
          <span className="live-q-icon" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.6-3.6" />
            </svg>
          </span>
          {s.question}
        </div>

        <p className="live-a">
          {beforeShown}
          <span className={brandDone ? "live-brand marked" : "live-brand"}>{brandShown}</span>
          {afterShown}
          {!settled && <span className="live-caret" aria-hidden="true" />}
        </p>

        <div className={settled ? "live-foot in" : "live-foot"}>
          <span className="live-chip">Named</span>
          <span className="live-meta">position 1 of 3 · 2 sources cited</span>
        </div>
      </div>

      <div className="live-rail" aria-hidden="true">
        {SCENES.map((x, i) => (
          <span key={x.assistant} className={i === scene ? "live-step on" : "live-step"} />
        ))}
      </div>
    </div>
  );
}
