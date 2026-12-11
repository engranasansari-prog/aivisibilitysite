import { BRAND } from "./theme";

/** What the root layout's title template adds after a page's own title. */
export const TITLE_SUFFIX = ` · ${BRAND}`;

/**
 * Google shows about 600 pixels of a result's title (Arial, 20px) and cuts
 * the rest with "…"; 580 leaves room for that.
 */
const TITLE_MAX_PX = 580;

/**
 * Widths in pixels of the printable ASCII characters, space to "~", in Arial
 * at 20px (measured with Liberation Sans, which has Arial's metrics).
 */
const ASCII_PX = [
  5.6, 5.6, 7.1, 11.1, 11.1, 17.8, 13.3, 3.8, 6.7, 6.7, 7.8, 11.7, 5.6, 6.7, 5.6, 5.6, 11.1, 11.1, 11.1, 11.1, 11.1,
  11.1, 11.1, 11.1, 11.1, 11.1, 5.6, 5.6, 11.7, 11.7, 11.7, 11.1, 20.3, 13.3, 13.3, 14.4, 14.4, 13.3, 12.2, 15.6, 14.4,
  5.6, 10, 13.3, 11.1, 16.7, 14.4, 15.6, 13.3, 15.6, 14.4, 13.3, 12.2, 14.4, 13.3, 18.9, 13.3, 13.3, 12.2, 5.6, 5.6,
  5.6, 9.4, 11.1, 6.7, 11.1, 11.1, 10, 11.1, 11.1, 5.6, 11.1, 11.1, 4.4, 4.4, 10, 4.4, 16.7, 11.1, 11.1, 11.1, 11.1,
  6.7, 10, 5.6, 11.1, 10, 14.4, 10, 10, 10, 6.7, 5.2, 6.7, 11.7,
];

/** The other characters our titles use; anything else counts as a wide letter. */
const OTHER_PX: Record<string, number> = { "é": 11.1, "’": 4.4, "·": 6.7, "—": 20, "–": 11.1, "“": 6.7, "”": 6.7 };

/** About how wide a title is in a Google result, in pixels. */
export function titleWidth(title: string): number {
  let px = 0;
  for (const ch of title) {
    const code = ch.codePointAt(0) ?? 0;
    px += code >= 32 && code <= 126 ? ASCII_PX[code - 32] : (OTHER_PX[ch] ?? 13.3);
  }
  return px;
}

/**
 * A page's title for search results: with " · TownTalk AI" when the whole
 * fits in a result, otherwise the page's own words alone. Google would cut
 * the end of a longer one, and the end is the brand or, worse, the words an
 * owner searched for; it shows the site's name above every result anyway.
 */
export function searchTitle(title: string): string | { absolute: string } {
  return titleWidth(title + TITLE_SUFFIX) <= TITLE_MAX_PX ? title : { absolute: title };
}
