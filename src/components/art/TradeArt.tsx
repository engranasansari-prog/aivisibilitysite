import type { ReactNode } from "react";

/**
 * One line drawing per trade, on a soft lime disc: ink outlines, white
 * fills, one lime accent each. The homepage's "Who it's for" cards use
 * them; they are drawn on a 120px grid and scale cleanly.
 *
 * Decorative: the trade's name always sits next to the drawing.
 */

const INK = "#15171c";
const LIME = "#c8ff4d";
const LIME_SOFT = "#e9ffb0";
const WHITE = "#fff";

const ART = {
  // a smiling tooth with a sparkle
  dentists: (
    <>
      <path d="M36 42c0-13 14-18 24-11 10-7 24-2 24 11 0 14-6 21-8 37-1 9-4 19-8 19-5 0-5-17-8-17s-3 17-8 17c-4 0-7-10-8-19-2-16-8-23-8-37z" fill={WHITE} />
      <circle cx="50" cy="51" r="2.8" fill={INK} stroke="none" />
      <circle cx="70" cy="51" r="2.8" fill={INK} stroke="none" />
      <path d="M52 60q8 6 16 0" />
      <path d="M93 19v14M86 26h14" strokeWidth="3" />
    </>
  ),
  // a van with a water drop on its side
  "home-services": (
    <>
      <path d="M16 80V52a6 6 0 0 1 6-6h48v34z" fill={WHITE} />
      <path d="M70 54h17l13 14v12H70z" fill={WHITE} />
      <path d="M75 59h10l8 9H75z" fill={LIME} />
      <path d="M43 54c-5 7-7 10-7 13a7 7 0 0 0 14 0c0-3-2-6-7-13z" fill={LIME} />
      <circle cx="34" cy="82" r="8" fill={WHITE} />
      <circle cx="84" cy="82" r="8" fill={WHITE} />
      <path d="M14 97h92" strokeDasharray="1 8" />
    </>
  ),
  // the scales of justice, one pan lime
  "law-firms": (
    <>
      <path d="M60 26v62" />
      <path d="M30 37h60" />
      <circle cx="60" cy="25" r="4.5" fill={WHITE} />
      <path d="M18 64L30 37L42 64M78 64L90 37L102 64" />
      <path d="M15 64a15 8 0 0 0 30 0z" fill={LIME} />
      <path d="M75 64a15 8 0 0 0 30 0z" fill={WHITE} />
      <path d="M44 94h32M50 88h20" />
    </>
  ),
  // a steaming cup with a lime band
  restaurants: (
    <>
      <path d="M48 33c-4-5 4-8 0-13M60 33c-4-5 4-8 0-13M72 33c-4-5 4-8 0-13" />
      <path d="M34 42h50v22a20 20 0 0 1-20 20H54a20 20 0 0 1-20-20z" fill={WHITE} />
      <path d="M38 55h42" stroke={LIME} strokeWidth="8" strokeLinecap="butt" />
      <path d="M84 48h5a9 9 0 0 1 0 18h-6" />
      <path d="M24 93h72" />
    </>
  ),
  // a clipboard with a cross
  clinics: (
    <>
      <rect x="34" y="28" width="52" height="68" rx="9" fill={WHITE} />
      <rect x="47" y="21" width="26" height="13" rx="5" fill={LIME} />
      <path d="M60 48v22M49 59h22" strokeWidth="6" />
      <path d="M46 83h28" />
    </>
  ),
  // a house and its sign
  "real-estate": (
    <>
      <path d="M18 60l27-21 27 21v32H18z" fill={WHITE} />
      <path d="M38 92V75h14v17" />
      <rect x="56" y="64" width="10" height="9" rx="2" fill={LIME} />
      <path d="M100 94V48M100 54H76" />
      <path d="M80 54v8M92 54v8" strokeWidth="2.5" />
      <rect x="76" y="62" width="20" height="15" rx="3" fill={LIME} />
    </>
  ),
  // a lime roof and a ladder
  roofers: (
    <>
      <path d="M28 62v30h60V62" fill={WHITE} />
      <path d="M12 66L58 30l46 36z" fill={LIME} />
      <path d="M36 52h44M26 60h64" strokeWidth="2.5" />
      <path d="M50 92V76h14v16" />
      <path d="M88 100L100 54M100 100L110 58M91 90h12M94 79h11M97 68h10" strokeWidth="3" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type TradeArtName = keyof typeof ART;

export default function TradeArt({ name, size = 92, className }: { name: TradeArtName; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke={INK}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="60" cy="60" r="54" fill={LIME_SOFT} stroke="none" />
      {ART[name]}
    </svg>
  );
}
