"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import TradeArt, { type TradeArtName } from "@/components/art/TradeArt";
import { AUDIT_PRICE, AUDIT_USD } from "@/lib/prices";
import { MISSED_MAX, MISSED_ORDER, MISSED_TRADES } from "@/lib/missed-value";
import { setTradeChoice, useTradeChoice } from "@/lib/trade-choice";

/**
 * "What is one missed customer worth?": two sliders (what one new customer
 * is worth, how many a month ask AI and pick someone else) and the money
 * that adds up to in a year, drawn as people walking away and as a bar next
 * to the audit's one price. It ends on the free scan, so the number a
 * visitor has just worked out leads straight to checking whether it's real.
 *
 * The visitor's own numbers, worked out on the page; nothing is sent. The
 * starting values are an example and it says so. With `trade`, the trade
 * is fixed (a trade page); without, the home page shows trade chips.
 */

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** A number that counts to its new value (instantly under reduced motion). */
function useCountTo(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = still ? 1 : Math.min(1, (t - t0) / 600);
      const v = start + (target - start) * (1 - Math.pow(1 - k, 3));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

const WALKER_COLORS = ["var(--primary)", "var(--accent-ink)", "var(--mv-pink)", "var(--mv-teal)", "var(--mv-amber)"];

/** One customer: a head and a body, walking with a bob. */
function Walker({ i, n }: { i: number; n: number }) {
  return (
    <span className="mv-walker" style={{ "--i": i, "--n": n, "--c": WALKER_COLORS[i % WALKER_COLORS.length] } as CSSProperties}>
      <svg className="mv-bob" width="22" height="32" viewBox="0 0 22 32" aria-hidden="true">
        <circle cx="11" cy="7" r="5.5" />
        <path d="M2 31c0-8 4-13 9-13s9 5 9 13z" />
      </svg>
    </span>
  );
}

/** Your shop, quiet, on the left; a rival's, lit up, on the right; customers walking past yours to theirs. */
function Scene({ walkers }: { walkers: number }) {
  return (
    <div className="mv-scene" aria-hidden="true">
      <svg className="mv-shop mv-shop-you" width="92" height="96" viewBox="0 0 92 96">
        <rect x="8" y="34" width="76" height="58" rx="4" fill="#fff" stroke="#0f172a" strokeWidth="3" />
        <path d="M4 34l8-22h68l8 22z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
        <rect x="18" y="50" width="22" height="18" rx="2" fill="#f1f5f9" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="52" y="54" width="22" height="38" rx="2" fill="#f1f5f9" stroke="#0f172a" strokeWidth="2.5" />
        <text x="46" y="28" textAnchor="middle" fontSize="13" fontWeight="800" fill="#475569">YOU</text>
      </svg>
      <div className="mv-path">
        {Array.from({ length: walkers }, (_, i) => (
          <Walker key={i} i={i} n={walkers} />
        ))}
      </div>
      <svg className="mv-shop mv-shop-rival" width="100" height="112" viewBox="0 -8 100 112">
        <rect x="10" y="42" width="80" height="58" rx="4" fill="#fff" stroke="#0f172a" strokeWidth="3" />
        <path d="M6 42l8-22h72l8 22z" fill="#c4b5fd" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 42v6M30 42v6M46 42v6M62 42v6M78 42v6" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="20" y="58" width="24" height="18" rx="2" fill="#fde68a" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="56" y="62" width="24" height="38" rx="2" fill="#fde68a" stroke="#0f172a" strokeWidth="2.5" />
        <path className="mv-star" d="M50 -6l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#facc15" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
        <text x="50" y="36" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">AI PICK</text>
      </svg>
    </div>
  );
}

export default function MissedValue({
  trade: fixed,
  scanHref,
  auditHref,
  where,
}: {
  trade?: TradeArtName;
  scanHref: string;
  auditHref: string;
  /** Names the buttons for visitor stats: "home" or the trade's slug. */
  where: string;
}) {
  const [slug, setSlug] = useState<TradeArtName>(fixed ?? "dentists");
  const t = MISSED_TRADES[slug];
  const [value, setValue] = useState(t.value);
  const [missed, setMissed] = useState(t.missed);
  const id = useId();

  const pick = (s: TradeArtName) => {
    setSlug(s);
    setValue(MISSED_TRADES[s].value);
    setMissed(MISSED_TRADES[s].missed);
  };

  // On the home page, follow the trade the visitor picked at the top ("I run a…").
  const chosen = useTradeChoice();
  const [followed, setFollowed] = useState<TradeArtName | null>(null);
  if (!fixed && chosen && chosen !== followed) {
    setFollowed(chosen);
    if (chosen !== slug) pick(chosen);
  }

  const month = value * missed;
  const shownYear = useCountTo(month * 12);
  const year = month * 12;
  const toPay = Math.max(1, Math.ceil(AUDIT_USD / value));
  const auditShare = Math.min(100, Math.max(1.2, (AUDIT_USD / year) * 100));

  return (
    <div className="mv">
      {!fixed && (
        <div className="mv-trades" role="group" aria-label="Your kind of business">
          {MISSED_ORDER.map((s) => (
            <button key={s} type="button" className="mv-trade" aria-pressed={s === slug} onClick={() => {
                pick(s);
                setTradeChoice(s);
              }}>
              <TradeArt name={s} size={34} />
              {MISSED_TRADES[s].label}
            </button>
          ))}
        </div>
      )}

      <div className="mv-grid">
        <div className="mv-inputs">
          <div className="mv-field">
            <label htmlFor={`${id}-v`}>What one new {t.noun} is worth to you</label>
            <output htmlFor={`${id}-v`} className="mv-val">
              {money(value)}
            </output>
            <input
              id={`${id}-v`}
              type="range"
              min={t.step}
              max={t.max}
              step={t.step}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              style={{ "--fill": `${((value - t.step) / (t.max - t.step)) * 100}%` } as CSSProperties}
            />
          </div>
          <div className="mv-field">
            <label htmlFor={`${id}-m`}>
              New {t.nouns} a month who ask AI and choose someone else
            </label>
            <output htmlFor={`${id}-m`} className="mv-val">
              {missed}
            </output>
            <input
              id={`${id}-m`}
              type="range"
              min={1}
              max={MISSED_MAX}
              step={1}
              value={missed}
              onChange={(e) => setMissed(Number(e.target.value))}
              style={{ "--fill": `${((missed - 1) / (MISSED_MAX - 1)) * 100}%` } as CSSProperties}
            />
          </div>
          <Scene walkers={Math.min(missed, 8)} />
          <p className="mv-note">Starting values are only an example. Move them to your own numbers; nothing is sent.</p>
        </div>

        <div className="mv-out" aria-live="polite">
          <p className="mv-out-label">Walking past you, every year</p>
          <p className="mv-big">
            <span className="sr-only">{money(year)}</span>
            <span aria-hidden="true">{money(shownYear)}</span>
          </p>
          <p className="mv-month">
            {money(month)} a month, from {missed} {missed === 1 ? t.noun : t.nouns}
          </p>
          <div className="mv-bars" aria-hidden="true">
            <div className="mv-bar">
              <span className="mv-bar-name">Lost in a year</span>
              <span className="mv-track">
                <span className="mv-fill mv-fill-lost" style={{ width: "100%" }} />
              </span>
            </div>
            <div className="mv-bar">
              <span className="mv-bar-name">The audit, paid once</span>
              <span className="mv-track">
                <span className="mv-fill mv-fill-audit" style={{ width: `${auditShare}%` }} />
              </span>
              <b>{AUDIT_PRICE}</b>
            </div>
          </div>
          <p className="mv-pays">
            Win back {toPay === 1 ? `one ${t.noun}` : `${toPay} ${t.nouns}`} and the audit has paid for itself.
          </p>
          <div className="mv-actions">
            <Link href={scanHref} className="hm-btn hm-btn-ink" data-umami-event={`value-scan-${where}`}>
              See if AI names you, free
            </Link>
            <Link href={auditHref} className="hm-btn hm-btn-line" data-umami-event={`value-audit-${where}`}>
              Get the audit, {AUDIT_PRICE}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
