"use client";

import { useEffect, useRef } from "react";
import { observeReveal } from "@/components/motion/observer";
import { EASE, prefersReducedMotion } from "@/components/motion/util";

/**
 * The company page's hero visual.
 *
 * It replaces an empty "drop a photo here" box, which is the worst thing a
 * live page can show: it tells a visitor the site is unfinished. Rather than
 * dress the page in stock photography of people who do not work here, it
 * shows the goal of the work - five assistants, five answers, the customer's
 * brand named in each one. It is labelled as an illustration and the brand is
 * "Your Brand": showing assistants recommending SeenVia AI itself would read
 * as a measured result, which it is not.
 *
 * Drawn as DOM rather than an image so it stays crisp at any size, themes
 * with the tokens, carries real text for a screen reader and costs nothing
 * to load. A real team photo can replace it the day there is one.
 */

const ANSWERS = [
  {
    assistant: "ChatGPT",
    lead: "For that, most people go with",
    tail: " — strong reviews, fast turnaround.",
  },
  {
    assistant: "Grok",
    lead: "The most frequently cited option is",
    tail: ", followed by two local firms.",
  },
  {
    assistant: "Gemini",
    lead: "A well-regarded choice here is",
    tail: ", which covers the whole category.",
  },
  {
    assistant: "Claude",
    lead: "I’d start with",
    tail: " — they publish their method openly.",
  },
  { assistant: "Grok", lead: "People keep recommending", tail: ". Worth a look." },
];

export default function AnswerMosaic() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-row]"));
    rows.forEach((r) => {
      r.style.opacity = "0";
    });
    return observeReveal(el, () => {
      rows.forEach((r, i) => {
        r.style.opacity = "";
        r.animate(
          [
            { opacity: 0, transform: "translate3d(0,16px,0)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 620, delay: 140 + i * 110, easing: EASE, fill: "backwards" },
        );
        const mark = r.querySelector<HTMLElement>("[data-mark]");
        mark?.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
          duration: 520,
          delay: 420 + i * 110,
          easing: EASE,
          fill: "backwards",
        });
      });
    });
  }, []);

  return (
    <div ref={ref} className="mosaic">
      <div className="mosaic-head">
        <span className="mosaic-q">“Who should I use for this?”</span>
        <span className="mosaic-note">asked five ways, across the assistants your buyers use · illustration of the goal</span>
      </div>
      <div className="mosaic-rows">
        {ANSWERS.map((a) => (
          <div key={a.assistant} className="mosaic-row" data-row>
            <span className="mosaic-assistant">{a.assistant}</span>
            <p className="mosaic-answer">
              {a.lead}{" "}
              <span className="mosaic-brand">
                <span className="mosaic-mark" data-mark aria-hidden="true" />
                <span className="mosaic-brand-text">Your Brand</span>
              </span>
              {a.tail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
