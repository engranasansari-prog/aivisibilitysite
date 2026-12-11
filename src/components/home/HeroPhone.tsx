"use client";

import { useEffect, useRef, useState } from "react";
import Via from "@/components/via/Via";

/**
 * The hero's picture: a phone asking an assistant "Best dentist near me?".
 * It plays a 14-second loop: the answer names three other practices and
 * flags that yours is missing, then the same answer after the fix, with
 * "Your Practice" named second and highlighted.
 *
 * The switch under the phone answers the visitor: "Before" or "After the
 * fix" stops the loop on that answer. The loop also pauses while the phone
 * is off screen. Under reduced motion nothing moves and the phone shows the
 * finished answer, after the fix (the resting state of every part).
 *
 * An example, and labelled as one: every business named is made up.
 */

type Mode = "play" | "before" | "after";

const BEFORE = [
  { name: "Juniper Lane Dental", note: "Open Saturdays, same-day crowns" },
  { name: "Copperleaf Dental Studio", note: "Gentle with nervous patients" },
  { name: "Harbor & Pine Dentistry", note: "Takes most insurance" },
];

const AFTER = [
  { name: "Juniper Lane Dental", note: "Open Saturdays, same-day crowns" },
  { name: "Your Practice", note: "Crowns in one visit, evening hours", you: true },
  { name: "Copperleaf Dental Studio", note: "Gentle with nervous patients" },
];

function Spark() {
  return (
    <span className="hp-spark" aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 24 24">
        <path d="M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z" fill="currentColor" />
      </svg>
    </span>
  );
}

function Row({ n, name, note, you }: { n: number; name: string; note: string; you?: boolean }) {
  return (
    <div className={you ? "hp-row hp-row-you" : "hp-row"}>
      <span className="hp-n">{n}</span>
      <span className="hp-who">
        <b className={you ? "hp-mark" : undefined}>{name}</b>
        <span>{note}</span>
      </span>
    </div>
  );
}

export default function HeroPhone() {
  const [mode, setMode] = useState<Mode>("play");
  const [offscreen, setOffscreen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="hp" ref={ref} data-mode={mode} data-off={offscreen ? "" : undefined}>
      <div className="hp-device">
        <div className="hp-frame">
          <div
            className="hp-screen"
            role="img"
            aria-label="Example: someone asks an AI assistant for the best dentist near them. Before the fix, the answer names three other practices and leaves yours out. After the fix, your practice is named second. The names are made up."
          >
            <div className="hp-top" aria-hidden="true">
              <span className="hp-app">
                <Spark />
                AI assistant
              </span>
              <span>Example</span>
            </div>
            <div className="hp-ask" aria-hidden="true">
              <span className="hp-q">Best dentist near me?</span>
            </div>
            <div className="hp-body" aria-hidden="true">
              <div className="hp-before">
                <p>Three dentists near you with great reviews:</p>
                {BEFORE.map((r, i) => (
                  <Row key={r.name} n={i + 1} {...r} />
                ))}
                <div className="hp-flag">
                  <span className="hp-bang">!</span>
                  Your practice isn’t in this answer
                </div>
              </div>
              <div className="hp-after">
                <p>Three dentists near you with great reviews:</p>
                {AFTER.map((r, i) => (
                  <Row key={r.name} n={i + 1} {...r} />
                ))}
                <span className="hp-named">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                  Named, after the fix
                </span>
              </div>
            </div>
          </div>
        </div>
        <Via pose="scan" size={132} className="hp-via" />
      </div>
      <div className="hp-switch" role="group" aria-label="Show the example answer">
        <span className="hp-pill" aria-hidden="true" />
        <button type="button" aria-pressed={mode === "before"} onClick={() => setMode("before")}>
          Before
        </button>
        <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>
          After the fix
        </button>
      </div>
      <p className="hp-note">Example answer. The names are made up.</p>
    </div>
  );
}
