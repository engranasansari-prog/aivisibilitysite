import type { CSSProperties } from "react";
import { MARK_BUBBLE, MARK_DOT, MARK_STROKE } from "@/lib/brand-mark";

/**
 * The TownTalk AI mark, the same drawing as the favicon (`src/app/icon.svg`,
 * both from `src/lib/brand-mark.ts`): a speech bubble, the talk, holding one
 * dot, the customer named in it, on a lime tile. Beside the name in the menu
 * and the footer it is a sticker like the rest of the site: an ink outline
 * and a hard ink shadow. Hovering the home link tilts it and the dot hops
 * inside the bubble (`.brand-mark` in globals.css); never under reduced
 * motion. Via, the character, stays everywhere else.
 */
export default function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span className="brand-mark" style={{ "--bm": `${size}px` } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 64 64" width="100%" height="100%" focusable="false">
        <path d={MARK_BUBBLE} fill="none" stroke="var(--fg)" strokeWidth={MARK_STROKE} strokeLinejoin="round" />
        <circle className="brand-mark-dot" {...MARK_DOT} fill="var(--fg)" />
      </svg>
    </span>
  );
}
