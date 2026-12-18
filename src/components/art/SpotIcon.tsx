import type { ReactNode } from "react";

/**
 * Spot icons: one small drawing per idea the site explains, in the same
 * hand as `TradeArt` (ink outlines, white fills, one violet detail, on a soft
 * violet disc), so a card can say what it is about before anyone reads it.
 * Drawn on a 120px grid; they scale cleanly from 40px to 120px.
 *
 * Decorative: every icon sits beside words that say the same thing, so each
 * is `aria-hidden`. Never use one as the only label of a control.
 */

const INK = "#0f172a";
const VIOLET = "#c4b5fd";
const WHITE = "#fff";

const ICONS = {
  // two assistants talking: a white bubble and a violet one with dots
  assistants: (
    <>
      <path d="M22 36a10 10 0 0 1 10-10h34a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10H42l-12 10v-10a10 10 0 0 1-8-10z" fill={WHITE} />
      <path d="M50 62a10 10 0 0 1 10-10h28a10 10 0 0 1 10 10v16a10 10 0 0 1-8 10v10l-12-10H60a10 10 0 0 1-10-10z" fill={VIOLET} />
      <circle cx="64" cy="70" r="2.6" fill={INK} stroke="none" />
      <circle cx="74" cy="70" r="2.6" fill={INK} stroke="none" />
      <circle cx="84" cy="70" r="2.6" fill={INK} stroke="none" />
      <path d="M34 40h28M34 50h18" />
    </>
  ),
  // a page of answers, one row marked
  answers: (
    <>
      <rect x="30" y="20" width="60" height="80" rx="9" fill={WHITE} />
      <rect x="40" y="44" width="40" height="11" rx="5.5" fill={VIOLET} stroke="none" />
      <path d="M42 32h36M42 66h36M42 78h24M42 90h30" />
      <path d="M42 49.5h28" />
    </>
  ),
  // a podium: rivals on the top steps, you (violet) climbing
  rivals: (
    <>
      <path d="M46 52h28v46H46z" fill={WHITE} />
      <path d="M20 66h26v32H20z" fill={WHITE} />
      <path d="M74 76h26v22H74z" fill={VIOLET} />
      <path d="M60 24l4 8 9 1-6.5 6 1.5 9-8-4.5-8 4.5 1.5-9-6.5-6 9-1z" fill={WHITE} />
      <path d="M14 98h92" />
    </>
  ),
  // a source page under a magnifier
  sources: (
    <>
      <rect x="22" y="20" width="54" height="70" rx="8" fill={WHITE} />
      <path d="M32 34h32M32 46h24M32 58h28" />
      <circle cx="74" cy="72" r="17" fill={VIOLET} />
      <path d="M86 84l14 14" strokeWidth="6" />
    </>
  ),
  // a bubble holding a tick and a cross: what's right, what's wrong
  factcheck: (
    <>
      <path d="M18 34a12 12 0 0 1 12-12h60a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H54L38 92V78h-8a12 12 0 0 1-12-12z" fill={WHITE} />
      <circle cx="44" cy="50" r="12" fill={VIOLET} />
      <path d="M38.5 50.5l4 4 7.5-8" />
      <path d="M70 42l14 14M84 42L70 56" />
    </>
  ),
  // code on a page, a pencil writing it
  fixes: (
    <>
      <rect x="18" y="22" width="64" height="76" rx="9" fill={WHITE} />
      <path d="M36 46l-8 8 8 8M54 46l8 8-8 8" />
      <path d="M72 88l26-26 8 8-26 26-11 3z" fill={VIOLET} />
      <path d="M92 68l8 8" />
    </>
  ),
  // a calendar page with a return arrow: the re-check a month later
  recheck: (
    <>
      <rect x="20" y="26" width="70" height="66" rx="9" fill={WHITE} />
      <path d="M20 44h70" />
      <path d="M38 18v16M72 18v16" />
      <circle cx="82" cy="82" r="20" fill={VIOLET} />
      <path d="M74 80a9 9 0 1 1 3 7" />
      <path d="M72 74v7h7" />
    </>
  ),
  // a stopwatch, the hand most of the way round
  stopwatch: (
    <>
      <circle cx="60" cy="66" r="34" fill={WHITE} />
      <path d="M60 66V44" />
      <path d="M60 66l14 8" stroke={INK} />
      <path d="M50 18h20M60 18v14M88 36l6-6" />
      <path d="M60 32a34 34 0 0 1 34 34H60z" fill={VIOLET} stroke="none" />
      <circle cx="60" cy="66" r="34" />
      <circle cx="60" cy="66" r="4" fill={INK} stroke="none" />
    </>
  ),
  // a shield with a tick: the money-back promise
  shield: (
    <>
      <path d="M60 18l34 12v26c0 22-14 38-34 46-20-8-34-24-34-46V30z" fill={WHITE} />
      <path d="M60 30l22 8v18c0 15-9 26-22 32z" fill={VIOLET} stroke="none" />
      <path d="M60 18l34 12v26c0 22-14 38-34 46-20-8-34-24-34-46V30z" />
      <path d="M46 60l10 10 18-20" />
    </>
  ),
  // a search box with a question
  search: (
    <>
      <rect x="14" y="40" width="92" height="38" rx="19" fill={WHITE} />
      <circle cx="36" cy="58" r="8" fill={VIOLET} />
      <path d="M42 64l6 6" />
      <path d="M58 59h32" />
    </>
  ),
  // a map pin on a street corner: local answers
  pin: (
    <>
      <path d="M18 92l24-10 36 10 24-10" />
      <path d="M60 22a22 22 0 0 1 22 22c0 16-22 40-22 40S38 60 38 44a22 22 0 0 1 22-22z" fill={WHITE} />
      <circle cx="60" cy="44" r="8" fill={VIOLET} />
    </>
  ),
  // a directory listing card with stars
  listing: (
    <>
      <rect x="16" y="28" width="88" height="64" rx="10" fill={WHITE} />
      <circle cx="38" cy="52" r="10" fill={VIOLET} />
      <path d="M56 46h34M56 58h22" />
      <path d="M30 78l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8zM50 78l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z" fill={INK} stroke="none" />
    </>
  ),
  // two cards linked: the same details everywhere
  sync: (
    <>
      <rect x="14" y="30" width="44" height="54" rx="8" fill={WHITE} />
      <rect x="62" y="36" width="44" height="54" rx="8" fill={WHITE} />
      <path d="M24 46h24M24 58h16M72 52h24M72 64h16" />
      <circle cx="60" cy="88" r="12" fill={VIOLET} />
      <path d="M55 88l4 4 7-8" />
    </>
  ),
  // a friendly crawler robot reading a page
  robot: (
    <>
      <path d="M60 18v12" />
      <circle cx="60" cy="16" r="4" fill={VIOLET} />
      <rect x="28" y="30" width="64" height="50" rx="14" fill={WHITE} />
      <circle cx="47" cy="54" r="6" fill={VIOLET} />
      <circle cx="73" cy="54" r="6" fill={VIOLET} />
      <path d="M50 68h20" />
      <path d="M20 50v12M100 50v12" />
      <path d="M40 80v14h40V80" />
    </>
  ),
  // a text file with a folded corner and lines of markdown
  file: (
    <>
      <path d="M28 18h44l20 20v64H28z" fill={WHITE} />
      <path d="M72 18v20h20" />
      <path d="M38 52h8M52 52h28M38 66h8M52 66h20M38 80h8M52 80h24" />
      <rect x="36" y="27" width="26" height="12" rx="6" fill={VIOLET} stroke="none" />
    </>
  ),
  // structured data: curly braces around a tag
  schema: (
    <>
      <path d="M40 24c-10 0-10 8-10 16s-2 14-10 20c8 6 10 12 10 20s0 16 10 16" />
      <path d="M80 24c10 0 10 8 10 16s2 14 10 20c-8 6-10 12-10 20s0 16-10 16" />
      <rect x="44" y="46" width="32" height="28" rx="7" fill={VIOLET} />
      <path d="M52 56h16M52 64h10" />
    </>
  ),
  // a line chart going up
  chart: (
    <>
      <rect x="16" y="22" width="88" height="76" rx="10" fill={WHITE} />
      <path d="M28 82l18-18 14 10 30-30" />
      <circle cx="90" cy="44" r="7" fill={VIOLET} />
      <path d="M28 34v50h64" strokeOpacity="0.35" />
    </>
  ),
  // bars side by side: you against rivals
  compare: (
    <>
      <path d="M22 98h76" />
      <rect x="28" y="50" width="16" height="48" rx="4" fill={WHITE} />
      <rect x="52" y="34" width="16" height="64" rx="4" fill={WHITE} />
      <rect x="76" y="22" width="16" height="76" rx="4" fill={VIOLET} />
    </>
  ),
  // a target with the answer in the middle
  target: (
    <>
      <circle cx="56" cy="64" r="36" fill={WHITE} />
      <circle cx="56" cy="64" r="22" fill={VIOLET} />
      <circle cx="56" cy="64" r="9" fill={WHITE} />
      <path d="M56 64l36-36M80 28h12v12" />
    </>
  ),
  // a sparkle over a bubble: generative answers
  sparkle: (
    <>
      <path d="M20 44a12 12 0 0 1 12-12h40a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12H48L34 92V80h-2a12 12 0 0 1-12-12z" fill={WHITE} />
      <path d="M88 18c2 10 6 14 16 16-10 2-14 6-16 16-2-10-6-14-16-16 10-2 14-6 16-16z" fill={VIOLET} />
      <path d="M34 50h34M34 62h22" />
    </>
  ),
  // a megaphone: getting mentioned elsewhere
  megaphone: (
    <>
      <path d="M24 52h14l42-24v64L38 68H24z" fill={WHITE} />
      <path d="M38 68l6 24h12l-5-22" fill={WHITE} />
      <path d="M90 48c6 3 6 21 0 24" />
      <path d="M98 40c10 6 10 34 0 40" stroke={INK} />
      <rect x="24" y="52" width="14" height="16" fill={VIOLET} stroke="none" />
      <path d="M24 52h14v16H24z" />
    </>
  ),
  // a report sent on: a page with a paper plane
  report: (
    <>
      <rect x="20" y="20" width="58" height="76" rx="9" fill={WHITE} />
      <path d="M32 36h34M32 48h24" />
      <rect x="32" y="60" width="8" height="22" rx="2" fill={INK} stroke="none" />
      <rect x="45" y="68" width="8" height="14" rx="2" fill={INK} stroke="none" />
      <path d="M68 72l34-16-12 36-8-12z" fill={VIOLET} />
      <path d="M82 80l20-24" />
    </>
  ),
  // two hands meeting: we do it with you
  team: (
    <>
      <circle cx="42" cy="40" r="13" fill={WHITE} />
      <circle cx="80" cy="40" r="13" fill={VIOLET} />
      <path d="M18 92c0-16 11-26 24-26s24 10 24 26z" fill={WHITE} />
      <path d="M56 92c0-16 11-26 24-26s24 10 24 26z" fill={VIOLET} />
    </>
  ),
  // a storefront under an awning: your business
  store: (
    <>
      <path d="M24 54v42h72V54" fill={WHITE} />
      <path d="M18 34h84l-6 20H24z" fill={VIOLET} />
      <path d="M38 34l-4 20M60 34v20M82 34l4 20" />
      <path d="M50 96V72h20v24" />
      <path d="M14 96h92" />
    </>
  ),
  // a gift box: it's free
  gift: (
    <>
      <rect x="24" y="48" width="72" height="48" rx="6" fill={WHITE} />
      <rect x="18" y="36" width="84" height="16" rx="5" fill={WHITE} />
      <path d="M54 36h12v60H54z" fill={VIOLET} />
      <path d="M60 36c-4-12-20-14-20-4 0 6 12 4 20 4zM60 36c4-12 20-14 20-4 0 6-12 4-20 4z" />
    </>
  ),
  // a building with a flag: agencies
  agency: (
    <>
      <rect x="28" y="34" width="64" height="62" rx="5" fill={WHITE} />
      <path d="M40 48h10M70 48h10M40 62h10M70 62h10" />
      <path d="M52 96V74h16v22" fill={VIOLET} />
      <path d="M60 34V16" />
      <path d="M60 16h18l-5 6 5 6H60" fill={VIOLET} />
      <path d="M16 96h88" />
    </>
  ),
  // an envelope: sent to your inbox
  mail: (
    <>
      <rect x="16" y="30" width="88" height="60" rx="9" fill={WHITE} />
      <path d="M18 34l42 30 42-30" />
      <circle cx="96" cy="30" r="11" fill={VIOLET} />
    </>
  ),
  // a red cross in a bubble: left out of the answer (no red: it's an icon)
  missing: (
    <>
      <path d="M20 36a12 12 0 0 1 12-12h56a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H52L36 92V78h-4a12 12 0 0 1-12-12z" fill={WHITE} />
      <path d="M50 40l20 20M70 40L50 60" />
    </>
  ),
  // a speech bubble with your name highlighted in it
  named: (
    <>
      <path d="M20 36a12 12 0 0 1 12-12h56a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H52L36 92V78h-4a12 12 0 0 1-12-12z" fill={WHITE} />
      <rect x="32" y="38" width="44" height="13" rx="6.5" fill={VIOLET} stroke="none" />
      <path d="M34 44.5h36M34 62h40" />
    </>
  ),
  // a question mark in a bubble: not knowing why
  question: (
    <>
      <circle cx="60" cy="58" r="36" fill={WHITE} />
      <path d="M48 48a12 12 0 1 1 18 10c-4 2-6 5-6 9v3" />
      <circle cx="60" cy="82" r="3.5" fill={INK} stroke="none" />
    </>
  ),
  // a lightbulb: knowing why
  bulb: (
    <>
      <path d="M60 18a28 28 0 0 0-16 51v11h32V69a28 28 0 0 0-16-51z" fill={VIOLET} />
      <path d="M46 90h28M50 100h20" />
      <path d="M54 66l6-14 6 14" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type SpotIconName = keyof typeof ICONS;

export default function SpotIcon({
  name,
  size = 56,
  className,
  disc = true,
}: {
  name: SpotIconName;
  size?: number;
  className?: string;
  /** The soft violet disc behind the drawing. Off on dark or violet ground. */
  disc?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className ? `spot ${className}` : "spot"}
      fill="none"
      stroke={INK}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {disc && <circle cx="60" cy="60" r="58" fill="#ede9fe" stroke="none" />}
      {ICONS[name]}
    </svg>
  );
}
