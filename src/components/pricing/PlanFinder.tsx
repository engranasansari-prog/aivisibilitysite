"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { EASE, prefersReducedMotion } from "@/components/motion/util";
import Via from "@/components/via/Via";
import { OFFERS, PLAN_FINDER, PLAN_RESULTS, type Offer, type PlanAnswer } from "@/lib/content";

/** One step taken: the question's id and the answer chosen. */
type Step = { q: string; a: PlanAnswer };

/** "Free, no card", "$199, paid once", "$499 per month". */
function priceLine(o: Offer): ReactNode {
  if (o.priceValue === 0) return <span><strong>Free</strong>, no card</span>;
  if (o.priceValue === null) return <span><strong>{o.price}</strong> wholesale pricing</span>;
  return <span><strong>{o.price}</strong>{o.per === "one-time" ? ", paid once" : ` ${o.per}`}</span>;
}

/**
 * "Which one fits?" under the offers: one question at a time, at most three,
 * ending on the one offer that fits and why, with its own button. Answers
 * are buttons, not a form: nothing is sent anywhere. Focus follows each new
 * question (and the answer), so it works from the keyboard and with a
 * screen reader; "Back" undoes one step and "Start over" all of them.
 */
export default function PlanFinder({ asks }: { asks: string }) {
  const [steps, setSteps] = useState<Step[]>([]);
  const headRef = useRef<HTMLHeadingElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const moved = useRef(false);

  const last = steps.at(-1)?.a;
  const offerId: Offer["id"] | undefined = last?.offer;
  const offer = offerId ? OFFERS.find((o) => o.id === offerId) : undefined;
  const question = offer ? undefined : PLAN_FINDER.find((q) => q.id === (last?.next ?? PLAN_FINDER[0].id));

  // Each new step takes the focus and rises in. Not on the first paint.
  useEffect(() => {
    if (!moved.current) return;
    headRef.current?.focus({ preventScroll: true });
    if (prefersReducedMotion()) return;
    stageRef.current?.animate(
      [
        { opacity: 0, transform: "translate3d(0,26px,0)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420, easing: EASE },
    );
  }, [steps]);

  const go = (next: Step[]) => {
    moved.current = true;
    setSteps(next);
  };

  return (
    <section id="plan-finder" className="pf" aria-labelledby="pf-title">
      <div className="pf-top">
        <div>
          <h2 id="pf-title" className="pf-title">
            Not sure which one fits?
          </h2>
          <p className="pf-sub">Answer up to three questions and we’ll point you to one.</p>
        </div>
        <Via pose={offer ? "celebrate" : "think"} size={84} className="pf-via" />
      </div>

      {steps.length > 0 && (
        <ol className="pf-path" aria-label="Your answers">
          {steps.map((s) => (
            <li key={s.q}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {s.a.label}
            </li>
          ))}
        </ol>
      )}

      <div ref={stageRef} className="pf-stage">
        {question && (
          <div role="group" aria-labelledby={`pf-q-${question.id}`}>
            <h3 id={`pf-q-${question.id}`} ref={headRef} tabIndex={-1} className="pf-q">
              {question.q}
            </h3>
            <div className="pf-answers">
              {question.answers.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  className="pf-answer"
                  onClick={() => go([...steps, { q: question.id, a }])}
                  data-umami-event="plan-finder-answer"
                  data-umami-event-question={question.id}
                >
                  <span>{a.label}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        )}

        {offer && (
          <div className="pf-result">
            <h3 ref={headRef} tabIndex={-1} className="pf-q">
              {PLAN_RESULTS[offer.id].head}
            </h3>
            <p className="pf-price">
              <span className="pf-offer">{offer.name}</span> {priceLine(offer)}
            </p>
            <p className="pf-why">{PLAN_RESULTS[offer.id].why.replace("{asks}", asks)}</p>
            <div className="pf-actions">
              <Link
                href={offer.href}
                className="btn btn-primary"
                data-umami-event="plan-finder-cta"
                data-umami-event-offer={offer.id}
              >
                {offer.cta}&nbsp;→
              </Link>
              <a href={`#${offer.id}`} className="pf-link">
                See what’s included
              </a>
            </div>
          </div>
        )}
      </div>

      {steps.length > 0 && (
        <div className="pf-nav">
          <button type="button" className="pf-back" onClick={() => go(steps.slice(0, -1))}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Back
          </button>
          {steps.length > 1 && (
            <button type="button" className="pf-back" onClick={() => go([])}>
              Start over
            </button>
          )}
        </div>
      )}
    </section>
  );
}
