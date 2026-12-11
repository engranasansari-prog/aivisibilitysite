"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "Ten links became one answer", acted out once when it scrolls into view:
 * a page of search results folds away and one assistant's answer takes its
 * place, naming three plumbers, and the line under it marks that your
 * company is not one of them. "Play again" runs it again.
 *
 * Under reduced motion (or without IntersectionObserver) it simply shows the
 * answer. Every business named is made up.
 */

const LINKS = [
  "Emergency plumbers near you: 12 picks",
  "24-hour plumbing: who actually picks up?",
  "Plumber reviews in your area",
  "What an emergency call-out costs",
  "Burst pipe? What to do before help arrives",
  "Top-rated drain cleaning services",
  "Licensed plumbers open now",
  "Water heater repair, same day",
  "Ask the neighbours: which plumber do you use?",
  "Map: plumbers within 5 miles",
];

const NAMED = ["Ferncastle Plumbing", "Quill & Copper Plumbing", "Tidewell Drain Co."];

export default function OneAnswer() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce || typeof IntersectionObserver === "undefined") {
      // Nothing to watch for: show the answer straight away.
      const t = setTimeout(() => setOn(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const replay = () => {
    if (timer.current) clearTimeout(timer.current);
    setOn(false);
    timer.current = setTimeout(() => setOn(true), 900);
  };

  return (
    <div className="oa">
      <div ref={ref} className={on ? "oa-stage on" : "oa-stage"}>
        <ul className="oa-links" aria-hidden="true">
          {LINKS.map((l) => (
            <li key={l}>
              <span className="oa-fav" />
              <span className="oa-link">{l}</span>
            </li>
          ))}
        </ul>
        <figure className="oa-answer">
          <figcaption className="oa-from">
            <span className="oa-spark" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24">
                <path d="M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z" fill="currentColor" />
              </svg>
            </span>
            One AI answer
          </figcaption>
          <p className="oa-q">“Emergency plumber open now?”</p>
          <p className="oa-lead">Three plumbers near you can come out tonight:</p>
          <ol className="oa-named">
            {NAMED.map((n, i) => (
              <li key={n}>
                <span className="oa-n" aria-hidden="true">
                  {i + 1}
                </span>
                {n}
              </li>
            ))}
          </ol>
          <p className="oa-gap">
            <b>Your company</b> <span className="oa-gapm">is not in the answer</span>
          </p>
        </figure>
      </div>
      <div className="oa-foot">
        <p className="oa-note">Example. The names are made up.</p>
        <button type="button" className="oa-replay" onClick={replay}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2.5 8a5.5 5.5 0 1 0 1.8-4.1" />
            <path d="M2.5 2.5v3h3" />
          </svg>
          Play again
        </button>
      </div>
    </div>
  );
}
