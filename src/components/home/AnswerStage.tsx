"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Via from "@/components/via/Via";
import { prefersReducedMotion } from "@/components/motion/util";

/**
 * The hero visual: one buyer question, four assistants' answers, dealt like
 * cards. The front answer plays out — the question types, the recommendations
 * arrive, and Via either highlights "Your Brand" or flags that it is missing —
 * then the deck moves on to the next assistant.
 *
 * It is an illustration and says so: the brand is "Your Brand", every other
 * business is made up, and a caption labels it as an example. Decorative to
 * assistive tech except for one label describing what it shows. Under reduced
 * motion the deck holds still on the first answer, fully drawn.
 */

type Row = { name: string; note: string; you?: boolean };
type Card = { id: string; name: string; dot: string; rows: Row[]; result: { label: string; named: boolean } };

const QUESTION = "What’s the best coffee roaster in Austin?";

const CARDS: Card[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    dot: "#10a37f",
    rows: [
      { name: "Lumen Roastworks", note: "light roasts, two cafés" },
      { name: "Your Brand", note: "small batches, roasted weekly", you: true },
      { name: "Kestrel Coffee Bar", note: "great espresso" },
    ],
    result: { label: "Cited #2", named: true },
  },
  {
    id: "gemini",
    name: "Gemini",
    dot: "linear-gradient(135deg, #4285f4, #9b72cb)",
    rows: [
      { name: "Lumen Roastworks", note: "the local favourite" },
      { name: "Kestrel Coffee Bar", note: "good for working" },
      { name: "Old Pecan Roasters", note: "classic dark roasts" },
    ],
    result: { label: "Not mentioned", named: false },
  },
  {
    id: "claude",
    name: "Claude",
    dot: "#d97757",
    rows: [
      { name: "Your Brand", note: "roast date on every bag", you: true },
      { name: "Lumen Roastworks", note: "bright, fruity coffees" },
      { name: "Tandem & Tide", note: "single-origin pour-over" },
    ],
    result: { label: "Cited #1", named: true },
  },
  {
    id: "grok",
    name: "Grok",
    dot: "#15171c",
    rows: [
      { name: "Kestrel Coffee Bar", note: "popular downtown" },
      { name: "Old Pecan Roasters", note: "since 1998" },
      { name: "Your Brand", note: "small-batch, East Austin", you: true },
    ],
    result: { label: "Cited #3", named: true },
  },
];

const HOLD_MS = 5600;

export default function AnswerStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);

  // Deal the next answer every few seconds — only while the stage is on
  // screen and the tab is visible, and never under reduced motion.
  useEffect(() => {
    const el = stageRef.current;
    // Under reduced motion the deck holds on the first answer; CSS stops the
    // rest of the motion.
    if (!el || prefersReducedMotion()) return;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      el.dataset.paused = String(!onScreen);
    });
    io.observe(el);
    const t = setInterval(() => {
      if (onScreen && !document.hidden) setActive((a) => (a + 1) % CARDS.length);
    }, HOLD_MS);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, []);

  // A gentle tilt toward the pointer, on devices that have one.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--mx", x.toFixed(3));
        el.style.setProperty("--my", y.toFixed(3));
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      el.style.setProperty("--mx", "0");
      el.style.setProperty("--my", "0");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  const front = CARDS[active];

  return (
    <div
      ref={stageRef}
      className="st"
      role="img"
      aria-label="Example: four AI assistants answer “What’s the best coffee roaster in Austin?”. Your Brand is recommended by ChatGPT, Claude and Grok, and missing from Gemini."
    >
      <div className="st-radar" aria-hidden="true">
        <span className="st-ring st-ring-1" />
        <span className="st-ring st-ring-2" />
        <span className="st-ring st-ring-3" />
        <span className="st-sweep" />
      </div>

      <div className="st-deck" aria-hidden="true">
        {CARDS.map((c, i) => {
          const slot = (i - active + CARDS.length) % CARDS.length;
          return (
            <article key={c.id} className="st-card" data-slot={slot} data-active={slot === 0 ? "true" : undefined}>
              <header className="st-head">
                <span className="st-dot" style={{ background: c.dot }} />
                <span className="st-name">{c.name}</span>
                <span className="st-label">AI answer</span>
              </header>
              <div className="st-body">
                <p className="st-q">
                  <span>{QUESTION}</span>
                </p>
                <div className="st-answer">
                  <span className="st-typing">
                    <i />
                    <i />
                    <i />
                  </span>
                  <ol className="st-list">
                    {c.rows.map((r, k) => (
                      <li key={r.name} className={r.you ? "is-you" : undefined} style={{ "--k": k } as CSSProperties}>
                        <span className="st-n">{k + 1}</span>
                        <span className="st-txt">
                          <b className={r.you ? "st-mark" : undefined}>{r.name}</b> — {r.note}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
                {!c.result.named && (
                  <div className="st-missing">
                    <span className="st-ghost">Your Brand</span> isn’t in this answer
                  </div>
                )}
                <footer className="st-foot">
                  <span className={c.result.named ? "st-res" : "st-res is-miss"}>{c.result.label}</span>
                  <span className="st-src">{c.result.named ? "named in the answer" : "a competitor took your spot"}</span>
                </footer>
              </div>
            </article>
          );
        })}
        <div className="st-via" key={front.id}>
          <Via pose={front.result.named ? "celebrate" : "think"} size={92} />
        </div>
      </div>

      <ScoreChip className="st-chip st-chip-score st-chip-float" />

      <div className="st-row" aria-hidden="true">
        <ScoreChip className="st-chip st-chip-score st-chip-inrow" />
        <div className="st-chip st-chip-src">
          <span className="st-chip-dot" />
          <span>
            <b>yelp.com</b>
            <small>
              <span className="st-wide">feeds the answers · </span>doesn’t name you
            </small>
          </span>
        </div>
        <div className="st-chip st-chip-fix">
          <span className="st-chip-doc">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M9 13h6M9 17h4" />
            </svg>
          </span>
          <span>
            <b>llms.txt</b>
            <small>
              written for you<span className="st-wide"> · ready to paste</span>
            </small>
          </span>
        </div>
      </div>

      <p className="st-caption" aria-hidden="true">
        Example · one buyer question, four assistants
      </p>
    </div>
  );
}

/** The example score, drawn as a ring. Decorative: the stage carries the label. */
function ScoreChip({ className }: { className: string }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <div className={className} aria-hidden="true">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--data-track)" strokeWidth="5" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${0.72 * c} ${c}`}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span>
        <b>72</b>
        <small>AI visibility score</small>
      </span>
    </div>
  );
}
