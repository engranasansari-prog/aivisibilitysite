"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import TradeArt, { type TradeArtName } from "@/components/art/TradeArt";
import { AUDIT_PRICE, AUDIT_USD } from "@/lib/prices";
import { MISSED_MAX, MISSED_ORDER, MISSED_TRADES } from "@/lib/missed-value";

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

function Person({ i }: { i: number }) {
  return (
    <svg className="mv-person" style={{ "--i": i } as CSSProperties} width="22" height="30" viewBox="0 0 22 30" aria-hidden="true">
      <circle cx="11" cy="7" r="5" />
      <path d="M2 29c0-7 4-12 9-12s9 5 9 12z" />
    </svg>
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

  const month = value * missed;
  const year = month * 12;
  const toPay = Math.max(1, Math.ceil(AUDIT_USD / value));
  const auditShare = Math.min(100, Math.max(1.2, (AUDIT_USD / year) * 100));

  return (
    <div className="mv">
      {!fixed && (
        <div className="mv-trades" role="group" aria-label="Your kind of business">
          {MISSED_ORDER.map((s) => (
            <button key={s} type="button" className="mv-trade" aria-pressed={s === slug} onClick={() => pick(s)}>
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
          <div className="mv-people" aria-hidden="true">
            {Array.from({ length: missed }, (_, i) => (
              <Person key={i} i={i} />
            ))}
            <span className="mv-away">
              <svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 8h20M16 2l6 6-6 6" />
              </svg>
              to a rival the AI named
            </span>
          </div>
          <p className="mv-note">Starting values are only an example. Move them to your own numbers; nothing is sent.</p>
        </div>

        <div className="mv-out" aria-live="polite">
          <p className="mv-out-label">Walking past you, every year</p>
          <p className="mv-big">{money(year)}</p>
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
