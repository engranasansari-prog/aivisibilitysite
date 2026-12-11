"use client";

import { useState } from "react";
import Reveal from "@/components/motion/Reveal";
import Eyebrow from "@/components/motion/Eyebrow";

const STEPS = [
  {
    n: "01",
    title: "We build your question set",
    body: "Real buyer questions for your category and area — never questions containing your brand name. A question you only win because it names you proves nothing.",
  },
  {
    n: "02",
    title: "We ask every assistant",
    body: "The same questions go to ChatGPT, Gemini, Claude and Grok. They retrieve differently and disagree often, so each gets its own score rather than one blended number.",
  },
  {
    n: "03",
    title: "We read what came back",
    body: "For every answer we record whether you were named, where you appeared among the brands listed, who was named instead, and which sources the assistant cited.",
  },
  {
    n: "04",
    title: "We show you the evidence",
    body: "Every finding comes with the sentence behind it. You can check our work on any line of the report — and you should.",
  },
];

/**
 * Trust through method rather than through quotes.
 *
 * For a company whose product is measurement, showing exactly how the
 * measurement works is stronger proof than any testimonial — and it is proof
 * we can actually stand behind.
 *
 * Built as a disclosure list rather than four cards. The four step titles are
 * always visible, so the whole method is legible in one glance; the detail
 * opens on demand. As cards it was a thousand pixels of text that a visitor
 * either read in full or skipped in full, and almost everyone skipped.
 */
export default function Methodology() {
  const [open, setOpen] = useState<string | null>("01");

  return (
    <div style={{ padding: "96px 28px 100px" }}>
      <div style={{ maxWidth: 1060, margin: "0 auto" }}>
        <Eyebrow>The method</Eyebrow>
        <Reveal
          as="h2"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(30px,3.8vw,46px)",
            lineHeight: 1.02,
            letterSpacing: "-0.04em",
            margin: "22px 0 16px",
            maxWidth: "20ch",
            color: "var(--fg)",
          }}
        >
          <span className="h-line">How we measure.</span>{" "}
          <span className="h-line">No black box.</span>
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 18.5,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "58ch",
            margin: "0 0 34px",
          }}
        >
          Most visibility tools hand you a number and ask you to trust it. Here is exactly what
          ours does, so you can judge the method rather than the marketing.
        </Reveal>

        <Reveal className="method">
          {STEPS.map((s) => {
            const isOpen = open === s.n;
            return (
              <div key={s.n} className={isOpen ? "method-row open" : "method-row"}>
                <h3 className="method-h">
                  <button
                    type="button"
                    className="method-btn"
                    aria-expanded={isOpen}
                    aria-controls={`method-${s.n}`}
                    onClick={() => setOpen(isOpen ? null : s.n)}
                  >
                    <span className="method-n">{Number(s.n)}</span>
                    <span className="method-title">{s.title}</span>
                    <span className="method-chev" aria-hidden="true">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div id={`method-${s.n}`} className="method-panel" hidden={!isOpen}>
                  <p className="method-body">{s.body}</p>
                </div>
              </div>
            );
          })}
        </Reveal>

        <Reveal className="method-caveat">
          <div className="method-caveat-label">And what we won&rsquo;t claim</div>
          <p className="method-caveat-body">
            We can&rsquo;t guarantee a position in any assistant&rsquo;s answer, and nobody
            honestly can — these systems are probabilistic and they change weekly. We don&rsquo;t
            plant hidden text or try to trick models; it doesn&rsquo;t hold and it gets you treated
            as spam. Which assistants we can query right now is published at{" "}
            <a href="/api/health" className="link-draw">
              /api/health
            </a>
            ; one we cannot reach is reported as unavailable, never estimated.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
