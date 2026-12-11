"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import Stagger from "@/components/motion/Stagger";
import { EASE, prefersReducedMotion } from "@/components/motion/util";

export type LearnTopic = { key: string; label: string; count: number };
export type LearnCard = { key: string; topic: string; node: ReactNode };

const noSubscribe = () => () => {};
const topicFromUrl = () => new URLSearchParams(window.location.search).get("topic");

/**
 * Learn's grid with a row of topic buttons over it. Every card is rendered on
 * the server and stays in the page (search engines and assistants read them
 * all); a topic only hides the others. The choice is kept in the address
 * (`?topic=how-to`), so a filtered list can be shared and survives a reload.
 *
 * The closing card fills whatever the last row of the cards shown leaves
 * empty, at two columns and at three, so the grid never ends on a lone card.
 */
export default function LearnGrid({
  topics,
  cards,
  promo,
}: {
  topics: LearnTopic[];
  cards: LearnCard[];
  promo: ReactNode;
}) {
  // The page is static, the same for every address, so a shared link's topic
  // is read in the browser. `picked` stays undefined until a button is pressed.
  const asked = useSyncExternalStore(noSubscribe, topicFromUrl, () => null);
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [said, setSaid] = useState("");
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const topic = picked !== undefined ? picked : topics.some((t) => t.key === asked) ? asked : null;

  // Cards that come back into view rise in, the way the grid first arrived.
  // Not before the grid's own first rise has run (Stagger holds them at 0).
  useEffect(() => {
    if (picked === undefined || prefersReducedMotion()) return;
    const shown = Array.from(
      wrapRef.current?.querySelectorAll<HTMLElement>(".res-grid > .res-item:not([hidden]), .res-grid > .res-promo") ?? [],
    ).filter((el) => el.style.opacity !== "0");
    shown.forEach((el, i) =>
      el.animate(
        [
          { opacity: 0, transform: "translate3d(0,26px,0) scale(0.985)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 460, delay: Math.min(i, 8) * 45, easing: EASE, fill: "backwards" },
      ),
    );
  }, [picked]);

  function choose(next: string | null) {
    setPicked(next);
    const t = topics.find((x) => x.key === next);
    setSaid(t ? `Showing ${t.count} of ${cards.length}: ${t.label}` : `Showing all ${cards.length}`);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("topic", next);
    else url.searchParams.delete("topic");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  const shown = topic ? cards.filter((c) => c.topic === topic).length : cards.length;
  const left2 = (2 - (shown % 2)) % 2 || 2;
  const left3 = (3 - (shown % 3)) % 3 || 3;

  return (
    <div ref={wrapRef}>
      <div className="res-filter" role="group" aria-label="Show one topic">
        <button
          type="button"
          className="res-chip"
          aria-pressed={topic === null}
          onClick={() => choose(null)}
          data-umami-event="learn-topic"
          data-umami-event-topic="all"
        >
          All <span className="res-chip-count">{cards.length}</span>
        </button>
        {topics.map((t) => (
          <button
            key={t.key}
            type="button"
            className="res-chip"
            aria-pressed={topic === t.key}
            onClick={() => choose(topic === t.key ? null : t.key)}
            data-umami-event="learn-topic"
            data-umami-event-topic={t.key}
          >
            {t.label} <span className="res-chip-count">{t.count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
      <Stagger className="res-grid">
        {cards.map((c) => (
          <div key={c.key} className="res-item" data-topic={c.topic} hidden={topic !== null && c.topic !== topic}>
            {c.node}
          </div>
        ))}
        <div
          className={`res-promo${left2 > 1 ? " res-promo-wide2" : ""}${left3 > 1 ? " res-promo-wide3" : ""}`}
          style={{ "--left-2": left2, "--left-3": left3 } as CSSProperties}
        >
          {promo}
        </div>
      </Stagger>
    </div>
  );
}
