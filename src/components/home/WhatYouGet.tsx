import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import { AUDIT_GETS, OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";
import { resultLabel } from "@/lib/scan/verdict";

/**
 * "Here's what you get": the $199 audit, shown on a phone, beside what it
 * contains. Competitors put their product front and centre; ours sat on
 * another page. The phone is drawn from the real sample audit (the same
 * typed data /sample-audit renders), so it can't drift from what a customer
 * receives, and it says it is a made-up business.
 */

const audit = OFFERS.find((o) => o.id === "audit")!;
const a = SAMPLE_AUDIT;
const named = a.grid.flat().filter((c) => c?.named).length;
// The three named most, then the business itself.
const voice = [...a.shareOfVoice.filter((v) => !v.self).slice(0, 3), ...a.shareOfVoice.filter((v) => v.self)];
const maxVoice = Math.max(1, ...voice.map((v) => v.answers));
const wrong = a.truth?.results.flatMap((r) => r.claims.filter((c) => c.verdict === "conflicts").map((c) => ({ ...c, who: r.assistant }))) ?? [];
const slip = wrong.find((w) => w.who === "Grok") ?? wrong[0];

function PhoneAudit() {
  return (
    <div
      className="wyg-phone"
      role="img"
      aria-label={`A sample audit on a phone, for a made-up coffee roaster: ${a.score}/100, named in ${named} of ${a.answersRead} answers, with each assistant's result, share of voice against competitors, a claim an assistant got wrong, and the ready-to-paste fixes.`}
    >
      <div className="wyg-screen" aria-hidden="true">
        <div className="wyg-status">
          <span>9:41</span>
          <span className="wyg-island" />
          <span className="wyg-bars">
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="wyg-mail">
          <div className="wyg-from">
            <span className="wyg-avatar">S</span>
            <span>
              <b>SeenVia AI</b>
              <em>Your AI Visibility Audit</em>
            </span>
          </div>
          <div className="wyg-eyebrow">AI Visibility Audit</div>
          <div className="wyg-domain">{a.domain}</div>
          <div className="wyg-score">
            {a.score}
            <span>/100</span>
            <b>{a.grade}</b>
          </div>
          <p className="wyg-lede">
            Named in <strong>{named} of {a.answersRead}</strong> answers, across {a.questions.length} questions and {a.checkedCount} assistants.
          </p>

          <div className="wyg-h">How each assistant answered</div>
          <ul className="wyg-rows">
            {a.results.map((r) => {
              const l = resultLabel(r);
              return (
                <li key={r.id}>
                  <span>{r.name}</span>
                  <b className={l.named ? "good" : ""}>{l.text}</b>
                </li>
              );
            })}
          </ul>

          <div className="wyg-h">Who gets named instead</div>
          <ul className="wyg-voice">
            {voice.map((v) => (
              <li key={v.name} className={v.self ? "you" : ""}>
                <span>{v.self ? "You" : v.name}</span>
                <i style={{ width: `${Math.round((v.answers / maxVoice) * 100)}%` }} />
              </li>
            ))}
          </ul>

          {slip && (
            <>
              <div className="wyg-h">What AI gets wrong</div>
              <div className="wyg-wrong">
                <div>
                  <b>{slip.who} says</b> {slip.claim}
                </div>
                {slip.siteSays && (
                  <div>
                    <b>Your site says</b> {slip.siteSays}
                  </div>
                )}
              </div>
            </>
          )}

          <div className="wyg-h">Your fixes, ready to paste</div>
          <div className="wyg-files">
            <span>llms.txt</span>
            <span>schema.json</span>
            <span>5 answers</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WhatYouGet() {
  return (
    <section className="wyg" aria-labelledby="wyg-title">
      <div className="wyg-layout">
        <Reveal className="wyg-art" from="scale">
          <span className="wyg-flag">Sample audit · a made-up business</span>
          <PhoneAudit />
        </Reveal>
        <div className="wyg-copy">
          <Eyebrow>The $199 audit</Eyebrow>
          <Reveal as="h2" id="wyg-title" className="home-h2">
            Here’s what you get.
          </Reveal>
          <Reveal as="p" className="home-lede">
            The free scan shows where you stand. The audit shows why, and hands you the fixes.
          </Reveal>
          <Stagger as="ol" className="wyg-list">
            {AUDIT_GETS.map((g, i) => (
              <li key={g.title}>
                <span className="wyg-n" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <b>{g.title}</b>
                  {g.body}
                </span>
              </li>
            ))}
          </Stagger>
          <div className="wyg-ctas">
            <Link href={audit.href} className="btn btn-primary" data-umami-event="home-buy-audit">
              Get the audit: $199&nbsp;→
            </Link>
            <Link href="/sample-audit" className="btn btn-secondary" data-umami-event="home-sample-audit">
              See the full sample
            </Link>
          </div>
          <p className="wyg-fine">
            By email within 24 hours of payment · One payment, nothing renews · {REFUND_DAYS}-day money-back guarantee
          </p>
        </div>
      </div>
    </section>
  );
}
