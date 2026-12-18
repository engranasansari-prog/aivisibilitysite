"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Via from "@/components/via/Via";
import { TRADES, type Trade } from "@/lib/hero-trades";

/**
 * The hero's picture: a phone asking an AI assistant for a local business.
 * An ink phone on a lime sticker card, playing a 14-second loop: the
 * question is typed, the assistant thinks, the answer names three others
 * one by one, and a red alert says yours is missing; then the same answer
 * after the fix, with yours named second, lifted and highlighted, a
 * "Named, after the fix" sticker popping out of the screen, and Via
 * switching from searching to celebrating. Each loop asks for a different
 * trade (a dentist, a family lawyer, a place to eat, a roofer), so the
 * picture says the service is for any local business, not one trade. The
 * trade changes at the end of a loop, while the screen is faded out; a
 * loop-end event that comes late (a page opened in a background tab) is
 * ignored, so the words never change in view.
 *
 * The switch under the phone answers the visitor: "Before" or "After the
 * fix" stops the loop on that answer (and on that trade). The loop also
 * pauses while the phone is off screen. Under reduced motion nothing moves
 * and the phone shows the first trade's finished answer, after the fix
 * (the resting state of every part, sticker and celebrating Via included).
 *
 * An example, and labelled as one: every business named is made up.
 */

type Mode = "play" | "before" | "after";

/** The loop's length: the 14s of every `hp-*` animation in globals.css. */
const LOOP_MS = 14000;

function Spark() {
  return (
    <span className="hp-spark" aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 24 24">
        <path d="M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z" fill="currentColor" />
      </svg>
    </span>
  );
}

function Check({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-6.5" />
    </svg>
  );
}

function Row({ n, name, note, you, i = 0 }: { n: number; name: string; note: string; you?: boolean; i?: number }) {
  return (
    <div className={you ? "hp-row hp-row-you" : "hp-row"} style={{ "--i": i } as CSSProperties}>
      <span className="hp-n">{n}</span>
      <span className="hp-who">
        <b className={you ? "hp-mark" : undefined}>{name}</b>
        <span>{note}</span>
      </span>
    </div>
  );
}

/** Short ink rays that flash around the sticker as it lands. */
function Burst() {
  const rays = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4 + Math.PI / 8;
    const r1 = 17;
    const r2 = 26;
    return `M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}L${(Math.cos(a) * r2).toFixed(1)} ${(Math.sin(a) * r2).toFixed(1)}`;
  }).join("");
  return (
    <svg className="hp-burst" width="60" height="60" viewBox="-30 -30 60 60" aria-hidden="true">
      <path d={rays} stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * `trades` defaults to the hero's four; a trade page passes its own one, and
 * the phone then loops that trade's question only.
 */
export default function HeroPhone({ trades = TRADES }: { trades?: Trade[] }) {
  const [mode, setMode] = useState<Mode>("play");
  const [offscreen, setOffscreen] = useState(false);
  const [n, setN] = useState(0);
  const trade = trades[n % trades.length];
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
          <span className="hp-island" aria-hidden="true" />
          <div
            className="hp-screen"
            role="img"
            aria-label={
              trades.length === 1
                ? `Example: someone asks an AI assistant “${trade.ask}” Before the fix, the answer names three others and leaves yours out. After the fix, yours is named second. The names are made up.`
                : "Example: someone asks an AI assistant for a local business, such as a dentist, a lawyer, a restaurant or a roofer. Before the fix, the answer names three others and leaves yours out. After the fix, yours is named second. The names are made up."
            }
            onAnimationIteration={(e) => {
              // the screen's own loop, not one of its parts
              if (e.target !== e.currentTarget) return;
              // Move on to the next trade while the screen is faded out (its first
              // 2%, 280ms). An event that comes late, as when the page sat in a
              // background tab, would swap the words in view: that loop keeps its trade.
              const loop = e.currentTarget
                .getAnimations?.()
                .find((a) => (a as CSSAnimation).animationName === "hp-scr");
              const at = loop && typeof loop.currentTime === "number" ? loop.currentTime % LOOP_MS : 0;
              if (at > 250) return;
              if (trades.length > 1) setN((i) => (i + 1) % trades.length);
            }}
          >
            <div className="hp-top" aria-hidden="true">
              <span className="hp-app">
                <Spark />
                AI assistant
              </span>
              <span className="hp-tag">Example</span>
            </div>
            <div className="hp-ask" aria-hidden="true">
              <span className="hp-q">{trade.ask}</span>
            </div>
            <div className="hp-body" aria-hidden="true">
              <span className="hp-dots">
                <i />
                <i />
                <i />
              </span>
              <div className="hp-before">
                <p>{trade.lead}</p>
                {trade.others.map((r, i) => (
                  // keyed by place, not name: a new trade reuses the rows, so their
                  // entrance stays in step with the screen's loop
                  <Row key={i} n={i + 1} i={i} {...r} />
                ))}
                <div className="hp-flag">
                  <span className="hp-x">
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <path d="M4 4l8 8M12 4l-8 8" />
                    </svg>
                  </span>
                  {yours} isn’t in this answer
                </div>
              </div>
              <div className="hp-after">
                <p>{trade.lead}</p>
                <Row n={1} {...trade.others[0]} />
                <Row n={2} name={trade.you} note={trade.youNote} you />
                <Row n={3} {...trade.others[1]} />
              </div>
            </div>
          </div>
        </div>
        <span className="hp-sticker" aria-hidden="true">
          <Burst />
          <span className="hp-tick">
            <Check />
          </span>
          Named, after the fix
        </span>
        <Via pose="scan" size={132} className="hp-via hp-via-look" />
        <Via pose="celebrate" size={132} className="hp-via hp-via-yay" />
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
