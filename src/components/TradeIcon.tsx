/**
 * One line icon per trade, shared by the homepage's "Who it's for" cards and
 * the industry pages (/for). Stroke icons on a 24px grid, drawn in
 * currentColor so they take the colour of the text around them.
 */

const ICONS = {
  // a molar
  tooth:
    "M7 3.5C4.8 3.5 3.5 5.4 3.5 7.7c0 2.4 1 4 1.6 6.3.5 2 .8 6.5 2.4 6.5 1.7 0 1.7-4.7 3-4.7h3c1.3 0 1.3 4.7 3 4.7 1.6 0 1.9-4.5 2.4-6.5.6-2.3 1.6-3.9 1.6-6.3 0-2.3-1.3-4.2-3.5-4.2-1.9 0-2.9 1.2-5 1.2S8.9 3.5 7 3.5z",
  // a wrench
  wrench: "M14.5 4.5a4.5 4.5 0 0 0-4.3 5.8L4 16.5a2.1 2.1 0 0 0 3 3l6.2-6.2a4.5 4.5 0 0 0 5.8-4.3l-2.6 2.6-2.8-.6-.6-2.8z",
  // the scales of justice
  scales: "M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0L5 7zM19 7l-3 6a3 3 0 0 0 6 0l-3-6z",
  // a cup with steam
  cup: "M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3",
  // a clinic with a cross
  clinic: "M4 20V8l8-4 8 4v12M2 20h20M12 9v6M9 12h6",
  // a shopping bag
  bag: "M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2",
  // a house with a door
  house: "M3 11.5 12 4l9 7.5M5.5 9.6V20h13V9.6M10 20v-5.5h4V20",
  // a pitched roof, two courses of shingles and a chimney
  roof: "M2 13.5 12 5l10 8.5M16 8.4V4.5h3v6.5M5.5 17.5 12 12l6.5 5.5M5.5 11v9h13v-9",
} as const;

export type TradeIconName = keyof typeof ICONS;

export default function TradeIcon({ name, size = 22 }: { name: TradeIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
