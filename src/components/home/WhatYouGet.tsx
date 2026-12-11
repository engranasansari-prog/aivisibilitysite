import Link from "next/link";
import { AUDIT_GETS, OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";
import { fixesFor } from "@/lib/scan/fixes";
import { numberWord } from "@/lib/scan/engine";

/**
 * "What the $199 audit gives you": the first page of a real-looking audit
 * beside what the audit contains. The card is drawn from the sample audit
 * (the same typed data /sample-audit renders, scored by the real scoring),
 * so it can't drift from what a customer receives, and it says it is a
 * made-up business.
 */

const audit = OFFERS.find((o) => o.id === "audit")!;
const a = SAMPLE_AUDIT;
const named = a.grid.flat().filter((c) => c?.named).length;
// The four named most, then the business itself.
const voice = [...a.shareOfVoice.filter((v) => !v.self).slice(0, 4), ...a.shareOfVoice.filter((v) => v.self)];
const maxVoice = Math.max(1, ...voice.map((v) => v.answers));
const rivalsAhead = a.shareOfVoice.filter((v) => !v.self && v.answers > (a.shareOfVoice.find((s) => s.self)?.answers ?? 0)).length;
const firstFixes = fixesFor(a, 3);
const ahead = numberWord(rivalsAhead);
const aheadWords = `${ahead.charAt(0).toUpperCase()}${ahead.slice(1)} ${rivalsAhead === 1 ? "rival comes" : "rivals come"} up more often.`;
const RING = 2 * Math.PI * 50;
const SHADES = ["var(--data-1)", "var(--data-2)", "var(--data-3)", "var(--data-4)"];

const Tick = () => (
  <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 8.5l3 3 6-6.5" />
  </svg>
);

export default function WhatYouGet() {
  return (
    <section className="hm-band hm-band-sunk" aria-labelledby="wyg-title">
      <div className="hm-wrap hm-wyg">
        <figure className="hm-wyg-art">
          <div className="hm-audit">
            <div className="hm-audit-head">
              <span>
                <span className="hm-audit-kind">AI Visibility Audit</span>
                <span className="hm-audit-name">{a.brand}</span>
              </span>
              <span className="hm-chip">Sample</span>
            </div>
            <div className="hm-audit-score">
              <svg viewBox="0 0 120 120" width="108" height="108" role="img" aria-label={`Score: ${a.score} out of 100`}>
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--data-track)" strokeWidth="14" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="var(--data-1)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${((a.score / 100) * RING).toFixed(1)} ${RING.toFixed(1)}`}
                  transform="rotate(-90 60 60)"
                />
                <text x="60" y="71" textAnchor="middle" className="hm-audit-num">
                  {a.score}
                </text>
              </svg>
              <span>
                <b>
                  {a.score} out of 100: {a.grade.toLowerCase()}
                </b>
                <span>
                  Named in {named} of {a.answersRead} answers. {aheadWords}
                </span>
              </span>
            </div>
            <div className="hm-audit-sec">
              <b>Who gets named</b>
              <div className="hm-voice">
                {voice.map((v, i) => (
                  <div key={v.name} className={v.self ? "hm-voice-row hm-voice-you" : "hm-voice-row"}>
                    <span className="hm-voice-name">{v.self ? `${v.name.split(" ")[0]} (you)` : v.name}</span>
                    <span className="hm-voice-track">
                      <span
                        style={{
                          width: `${Math.round((v.answers / maxVoice) * 100)}%`,
                          background: v.self ? "var(--data-you)" : SHADES[Math.min(i, SHADES.length - 1)],
                        }}
                      />
                    </span>
                    <b>{v.answers}</b>
                  </div>
                ))}
              </div>
            </div>
            <div className="hm-audit-sec hm-audit-fixes">
              <b>What to fix first</b>
              <ol>
                {firstFixes.map((f) => (
                  <li key={f.title}>{f.title}</li>
                ))}
              </ol>
            </div>
          </div>
          <figcaption className="hm-note">A sample audit for a made-up coffee roaster.</figcaption>
        </figure>
        <div className="hm-wyg-copy">
          <h2 id="wyg-title" className="hm-h2">
            What the {audit.price} audit gives you
          </h2>
          <ul className="hm-gets">
            {AUDIT_GETS.map((g) => (
              <li key={g.title}>
                <b>
                  <Tick />
                  {g.title}
                </b>
                <span>{g.body}</span>
              </li>
            ))}
          </ul>
          <div className="hm-actions">
            <Link href={audit.href} className="hm-btn hm-btn-ink" data-umami-event="home-buy-audit">
              Get the audit
            </Link>
            <Link href="/sample-audit" className="hm-btn hm-btn-line" data-umami-event="home-sample-audit">
              See the full sample
            </Link>
          </div>
          <p className="hm-fine">
            Paid once, nothing renews. Full refund within {REFUND_DAYS} days, no questions asked.
          </p>
        </div>
      </div>
    </section>
  );
}
