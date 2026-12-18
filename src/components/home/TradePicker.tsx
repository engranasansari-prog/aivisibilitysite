"use client";

import TradeArt from "@/components/art/TradeArt";
import { MISSED_ORDER, MISSED_TRADES } from "@/lib/missed-value";
import { setTradeChoice, useTradeChoice } from "@/lib/trade-choice";

/**
 * "I run a…": one tap tells the home page who it is talking to. The hero
 * phone then asks that trade's question and the calculator further down
 * starts on its numbers. Tapping the chosen trade again clears it.
 */
export default function TradePicker() {
  const choice = useTradeChoice();
  return (
    <div className="tp">
      <div className="tp-row" role="group" aria-label="I run a">
        <span className="tp-label" aria-hidden="true">
          I run a
        </span>
        {MISSED_ORDER.map((s) => (
          <button
            key={s}
            type="button"
            className="tp-chip"
            aria-pressed={choice === s}
            onClick={() => setTradeChoice(choice === s ? null : s)}
            data-umami-event="hero-trade"
            data-umami-event-trade={s}
          >
            <TradeArt name={s} size={24} />
            {MISSED_TRADES[s].short}
          </button>
        ))}
      </div>
    </div>
  );
}
