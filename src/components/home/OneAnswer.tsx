"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * "Ten links became one answer", acted out once when it scrolls into view.
 * It opens on a page of search results, ten links under the search box,
 * with a "10 links" sticker. Then the search box lights up and the list
 * feeds into it (the assistant reads them), the page steps back, and one
 * assistant's answer takes its place (the sticker pops to "1 answer"): the
 * question, three plumbers named one by one, then a red alert, with a
 * shake, that your company is not among them. "Play again" runs it again.
 *
 * Every move is a uniform transform or a fade (nothing is squashed, so the
 * text never distorts). Under reduced motion (or without
 * IntersectionObserver) it simply shows the answer. Every business named is
 * made up.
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

const at = (i: number) => ({ "--i": i }) as CSSProperties;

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
      { threshold: 0.6 },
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
    timer.current = setTimeout(() => setOn(true), 700);
  };

  return (
    <div className="oa">
      <div ref={ref} className={on ? "oa-stage on" : "oa-stage"}>
        <span className="oa-count" aria-hidden="true">
          <span className="oa-count-a">10 links</span>
          <span className="oa-count-b">1 answer</span>
        </span>
        <div className="oa-search" aria-hidden="true">
          <div className="oa-bar">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <circle cx="7" cy="7" r="4.6" />
              <path d="M10.5 10.5L14 14" />
            </svg>
            <span>emergency plumber open now</span>
          </div>
          <div className="oa-feed">
            <ul className="oa-links">
              {LINKS.map((l) => (
                <li key={l}>
                  <span className="oa-fav" />
                  <span className="oa-link">{l}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <figure className="oa-answer">
          <p className="oa-q">Emergency plumber open now?</p>
          <p className="oa-from">
            <span className="oa-spark" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24">
                <path d="M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z" fill="currentColor" />
              </svg>
            </span>
            One AI answer
          </p>
          <p className="oa-lead">Three plumbers near you can come out tonight:</p>
          <ol className="oa-named">
            {NAMED.map((n, i) => (
              <li key={n} style={at(i)}>
                <span className="oa-n" aria-hidden="true">
                  {i + 1}
                </span>
                {n}
              </li>
            ))}
          </ol>
          <p className="oa-gap">
            <span className="oa-x" aria-hidden="true">
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </span>
            <span>
              <b>Your company</b> is not in the answer
            </span>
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
