/**
 * The logo's drawing, on a 64-unit square: a speech bubble, the talk, holding
 * one dot, the customer named in it. `BrandMark.tsx` draws it in the menu and
 * the footer, `markSvgDocument` in the share pictures and the email header's
 * PNG (`scripts/render-via.ts`), and `src/app/icon.svg` (the favicon, which
 * can't import this file) repeats the same numbers: the self-test checks that
 * it still does.
 */
export const MARK_BUBBLE =
  "M23 13.5 H41 A10 10 0 0 1 51 23.5 V31.5 A10 10 0 0 1 41 41.5 H31 L19.5 51.5 L23 41.5 A10 10 0 0 1 13 31.5 V23.5 A10 10 0 0 1 23 13.5 Z";
export const MARK_STROKE = 6.5;
export const MARK_DOT = { cx: 32, cy: 28, r: 5.8 } as const;

/** The drawing alone, ink on transparent, for a tile drawn around it. */
export function markSvgDocument(size: number, ink = "#15171c"): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">` +
    `<path d="${MARK_BUBBLE}" fill="none" stroke="${ink}" stroke-width="${MARK_STROKE}" stroke-linejoin="round"/>` +
    `<circle cx="${MARK_DOT.cx}" cy="${MARK_DOT.cy}" r="${MARK_DOT.r}" fill="${ink}"/></svg>`
  );
}
