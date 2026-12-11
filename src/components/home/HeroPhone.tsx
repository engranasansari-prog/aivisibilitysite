"use client";

import { useEffect, useRef, useState } from "react";
import Via from "@/components/via/Via";

/**
 * The hero's picture: a phone asking an AI assistant for a local business.
 * It plays a 14-second loop: the answer names three others and flags that
 * yours is missing, then the same answer after the fix, with yours named
 * second and highlighted. Each loop asks for a different trade (a dentist,
 * a family lawyer, a place to eat, a roofer), so the picture says the
 * service is for any local business, not one trade. The trade changes at
 * the end of a loop, while the screen is faded out.
 *
 * The switch under the phone answers the visitor: "Before" or "After the
 * fix" stops the loop on that answer (and on that trade). The loop also
 * pauses while the phone is off screen. Under reduced motion nothing moves
 * and the phone shows the first trade's finished answer, after the fix
 * (the resting state of every part).
 *
 * An example, and labelled as one: every business named is made up.
 */

type Mode = "play" | "before" | "after";

type Listing = { name: string; note: string };
type Trade = {
  /** The question typed into the assistant. */
  ask: string;
  /** The answer's first line. */
  lead: string;
  /** What the visitor's business is called in this trade. */
  you: string;
  youNote: string;
  /** The three others the answer names before the fix. */
  others: [Listing, Listing, Listing];
};

const TRADES: Trade[] = [
  {
    ask: "Best dentist near me?",
    lead: "Three dentists near you with great reviews:",
    you: "Your Practice",
    youNote: "Crowns in one visit, evening hours",
    others: [
      { name: "Juniper Lane Dental", note: "Open Saturdays, same-day crowns" },
      { name: "Copperleaf Dental Studio", note: "Gentle with nervous patients" },
      { name: "Harbor & Pine Dentistry", note: "Takes most insurance" },
    ],
  },
  {
    ask: "Best family lawyer near me?",
    lead: "Three family lawyers near you with great reviews:",
    you: "Your Firm",
    youNote: "Fixed fees, plain answers",
    others: [
      { name: "Ashcombe & Reyes Law", note: "Free first consultation" },
      { name: "Wrenfield Family Law", note: "Divorce and custody cases" },
      { name: "Pellow Stanton Legal", note: "Evening and weekend calls" },
    ],
  },
  {
    ask: "Best place to eat near me?",
    lead: "Three places near you with great reviews:",
    you: "Your Restaurant",
    youNote: "Fresh pasta, a quiet patio",
    others: [
      { name: "Quince & Ember", note: "Wood-fired, open late" },
      { name: "Tamsin’s Table", note: "Great for groups" },
      { name: "Little Bramble Kitchen", note: "Plenty of vegan dishes" },
    ],
  },
  {
    ask: "Best roofer near me?",
    lead: "Three roofers near you with great reviews:",
    you: "Your Company",
    youNote: "Quotes within a day, tidy crews",
    others: [
      { name: "Kestrel Ridge Roofing", note: "Free roof inspections" },
      { name: "Tallowmere Roof Co.", note: "Storm repairs, fully insured" },
      { name: "Brackenfield Roofing", note: "Ten-year workmanship warranty" },
    ],
  },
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
  const [n, setN] = useState(0);
  const trade = TRADES[n];
  // the business the visitor owns, as this trade would call it: "Your practice", "Your firm"…
  const yours = trade.you.charAt(0) + trade.you.slice(1).toLowerCase();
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
            aria-label="Example: someone asks an AI assistant for a local business, such as a dentist, a lawyer, a restaurant or a roofer. Before the fix, the answer names three others and leaves yours out. After the fix, yours is named second. The names are made up."
            onAnimationIteration={(e) => {
              // the screen's own loop, not one of its parts: move on to the next trade while it is faded out
              if (e.target === e.currentTarget) setN((i) => (i + 1) % TRADES.length);
            }}
          >
            <div className="hp-top" aria-hidden="true">
              <span className="hp-app">
                <Spark />
                AI assistant
              </span>
              <span>Example</span>
            </div>
            <div className="hp-ask" aria-hidden="true">
              <span className="hp-q">{trade.ask}</span>
            </div>
            <div className="hp-body" aria-hidden="true">
              <div className="hp-before">
                <p>{trade.lead}</p>
                {trade.others.map((r, i) => (
                  <Row key={r.name} n={i + 1} {...r} />
                ))}
                <div className="hp-flag">
                  <span className="hp-bang">!</span>
                  {yours} isn’t in this answer
                </div>
              </div>
              <div className="hp-after">
                <p>{trade.lead}</p>
                <Row n={1} {...trade.others[0]} />
                <Row n={2} name={trade.you} note={trade.youNote} you />
                <Row n={3} {...trade.others[1]} />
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
