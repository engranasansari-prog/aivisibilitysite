import type { CSSProperties } from "react";

/**
 * The SeenVia AI mark, the same drawing as the favicon (`src/app/icon.svg`):
 * a V, for "Via", holding one dot, the customer, in its field, on a lime
 * tile. Beside the name in the menu and the footer it is a sticker like the
 * rest of the site: an ink outline and a hard ink shadow. Hovering the home
 * link tilts it and the dot hops (`.brand-mark` in globals.css); never under
 * reduced motion. Via, the character, stays everywhere else.
 */
export default function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span className="brand-mark" style={{ "--bm": `${size}px` } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 64 64" width="100%" height="100%" focusable="false">
        <path
          d="M15 18 L32 46 L49 18"
          fill="none"
          stroke="var(--fg)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle className="brand-mark-dot" cx="32" cy="22.5" r="6.6" fill="var(--fg)" />
      </svg>
    </span>
  );
}
