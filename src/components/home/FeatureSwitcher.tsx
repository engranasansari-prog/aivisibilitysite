"use client";

import { useEffect, useRef, useState } from "react";
import Bar from "@/components/motion/Bar";
import CountUp from "@/components/motion/CountUp";
import { BENTO_BENCHMARK, BENTO_COPY, BENTO_TRACKING } from "@/lib/content";
import { prefersReducedMotion } from "@/components/motion/util";

/**
 * The five capabilities, one at a time.
 *
 * This replaces a bento grid that put all six on screen at once in a block
 * about a thousand pixels tall. The information was all there, which was the
 * problem: a visitor who has been on the page for four seconds cannot tell
 * which of six cards is the one they came for, so they read none of them.
 *
 * Showing one, with its own visual, does three things the grid could not. It
 * halves the height. It gives the page something that responds to a click,
 * which a page made entirely of scroll-reveals does not have. And it lets
 * each capability have a real illustration instead of a shared card shape.
 *
 * It advances on its own until the first interaction, then stops for good —
 * enough to show that the tabs do something, never enough to move the panel
 * out from under someone who is reading it.
 */

type TabId = "track" | "benchmark" | "aeo" | "geo" | "local";

const TABS: { id: TabId; tag: string; title: string; body: string }[] = [
  { id: "track", tag: BENTO_COPY.track.tag, title: BENTO_COPY.track.title, body: BENTO_COPY.track.body },
  {
    id: "benchmark",
    tag: BENTO_COPY.benchmark.tag,
    title: BENTO_COPY.benchmark.title,
    body: "See which brands win each answer, how often, and which sources the assistant leaned on to decide.",
  },
  { id: "aeo", tag: BENTO_COPY.cells[0].tag, title: BENTO_COPY.cells[0].title, body: BENTO_COPY.cells[0].body },
  { id: "geo", tag: BENTO_COPY.cells[1].tag, title: BENTO_COPY.cells[1].title, body: BENTO_COPY.cells[1].body },
  { id: "local", tag: BENTO_COPY.cells[2].tag, title: BENTO_COPY.cells[2].title, body: BENTO_COPY.cells[2].body },
];

const ROTATE_MS = 5200;

const WINDOW_TITLE: Record<TabId, string> = {
  track: "Each assistant · yourbrand.com",
  benchmark: "Share of voice · 40 answers",
  aeo: "ChatGPT · answer",
  geo: "How the assistants see you",
  local: "Local questions · Austin, TX",
};

export default function FeatureSwitcher() {
  const [active, setActive] = useState<TabId>("track");
  const [touched, setTouched] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (touched || prefersReducedMotion()) return;
    const t = setInterval(() => {
      setActive((cur) => {
        const i = TABS.findIndex((x) => x.id === cur);
        return TABS[(i + 1) % TABS.length].id;
      });
    }, ROTATE_MS);
    return () => clearInterval(t);
  }, [touched]);

  const pick = (id: TabId) => {
    setTouched(true);
    setActive(id);
  };

  // Arrow keys move between tabs, as a tablist should.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((x) => x.id === active);
    let next = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    pick(TABS[next].id);
    listRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  };

  const current = TABS.find((t) => t.id === active)!;

  return (
    <div className="switcher">
      <div
        className="switcher-tabs"
        role="tablist"
        aria-orientation="vertical"
        aria-label="Platform capabilities"
        ref={listRef}
        onKeyDown={onKeyDown}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            className={active === t.id ? "switcher-tab active" : "switcher-tab"}
            onClick={() => pick(t.id)}
          >
            <span className="switcher-tag">{t.tag}</span>
            <span className="switcher-name">{t.title}</span>
          </button>
        ))}
      </div>

      <div
        className="switcher-panel"
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        tabIndex={0}
      >
        <div key={active} className="switcher-inner">
          <h3 className="switcher-title">{current.title}</h3>
          <p className="switcher-body">{current.body}</p>
          <div className="switcher-visual">
            {/* A small view of the product, not a measurement: every number
                and name in it is an example, and it says so. */}
            <div className="mini-win">
              <div className="mini-bar">
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <span className="mini-title">{WINDOW_TITLE[active]}</span>
                <span className="mini-ex">Example</span>
              </div>
              <div className="mini-body">{visualFor(active)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */

function visualFor(id: TabId) {
  if (id === "track") {
    return (
      <div className="viz-rows">
        {BENTO_TRACKING.map((row, i) => (
          <div key={row.name}>
            <div className="viz-row-head">
              <span>
                {row.name} <span className="viz-rank">Cited #{row.rank}</span>
              </span>
              <CountUp value={row.value} suffix="%" style={{ fontFamily: "var(--font-mono)" }} />
            </div>
            <Bar value={row.value} glow={i === 0} />
          </div>
        ))}
        <p className="viz-note">How often each assistant names you across your buyers’ questions, and its best position.</p>
      </div>
    );
  }

  if (id === "benchmark") {
    return (
      <div className="viz-rows">
        {BENTO_BENCHMARK.map((row) => (
          <div key={row.name} className={row.self ? "viz-bench you" : "viz-bench"}>
            <span className="viz-bench-name">{row.name}</span>
            <span className="viz-bench-track">
              <span className="viz-bench-fill" style={{ width: `${row.value}%` }} />
            </span>
            <span className="viz-bench-val">{row.value}%</span>
          </div>
        ))}
        <p className="viz-note">Share of voice in your category, assistant by assistant.</p>
      </div>
    );
  }

  if (id === "aeo") {
    return (
      <div className="viz-answer">
        <div className="viz-answer-q">“Which one should I use?”</div>
        <p className="viz-answer-a">
          The one most people recommend is <mark>your brand</mark> — it publishes its pricing
          openly and covers the whole category.
        </p>
        <div className="viz-answer-meta">Quoted directly · 3 sources cited</div>
        <p className="viz-note">
          Structured so the assistant can lift your sentence, not just link to your page.
        </p>
      </div>
    );
  }

  if (id === "geo") {
    return (
      <div className="viz-entity">
        {[
          { k: "Entity", v: "Recognised by 3 of 4 assistants" },
          { k: "Category", v: "Matches how buyers describe it" },
          { k: "Expertise", v: "Claims corroborated off-domain" },
          { k: "Consistency", v: "Same story on every source" },
        ].map((r) => (
          <div key={r.k} className="viz-entity-row">
            <span className="viz-entity-k">{r.k}</span>
            <span className="viz-entity-v">{r.v}</span>
          </div>
        ))}
        <p className="viz-note">
          What a model needs to believe before it is willing to name you.
        </p>
      </div>
    );
  }

  return (
    <div className="viz-local">
      {[
        { q: "best dentist near me", hit: true },
        { q: "emergency dentist open now", hit: true },
        { q: "affordable dental clinic downtown", hit: false },
      ].map((r) => (
        <div key={r.q} className={r.hit ? "viz-local-row hit" : "viz-local-row"}>
          <span className="viz-local-mark" aria-hidden="true" />
          <span className="viz-local-q">{r.q}</span>
          <span className="viz-local-state">{r.hit ? "named" : "not named"}</span>
        </div>
      ))}
      <p className="viz-note">Local questions, asked of each assistant for your city.</p>
    </div>
  );
}
