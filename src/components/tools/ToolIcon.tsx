import type { ToolId } from "@/lib/tools/catalog";

/**
 * One line icon per free tool, for the tool cards on /tools and under each
 * tool. Same grid and stroke as TradeIcon (24px, 1.8, round), drawn in
 * currentColor so the card's icon tile decides the colour.
 */

const ICONS: Record<ToolId, string> = {
  // a crawler: a robot head with an antenna, reading as a bot
  crawlers:
    "M7.5 8h9A2.5 2.5 0 0 1 19 10.5v6a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 16.5v-6A2.5 2.5 0 0 1 7.5 8zM12 8V5.2M12 4.2v.01M9.5 12.5V14M14.5 12.5V14M2.8 12v3M21.2 12v3",
  // a text file with a folded corner: llms.txt
  llms: "M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v4h4M9 11.5h6M9 15h6M9 8h2.5",
  // braces around three dots: structured data, {…}
  schema:
    "M8.5 4C6.7 4 6 4.9 6 6.5V9c0 1.3-.7 2.3-2 3 1.3.7 2 1.7 2 3v2.5C6 19.1 6.7 20 8.5 20M15.5 4c1.8 0 2.5.9 2.5 2.5V9c0 1.3.7 2.3 2 3-1.3.7-2 1.7-2 3v2.5c0 1.6-.7 2.5-2.5 2.5M9.5 12h.01M12 12h.01M14.5 12h.01",
};

export default function ToolIcon({ id, size = 22 }: { id: ToolId; size?: number }) {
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
      <path d={ICONS[id]} />
    </svg>
  );
}
