import Reveal from "@/components/motion/Reveal";
import { TICKER_ITEMS } from "@/lib/content";

function TickerList({ hidden = false }: { hidden?: boolean }) {
  return (
    <>
      {TICKER_ITEMS.map((text, i) => (
        <span key={i} className="ticker-item" aria-hidden={hidden || undefined}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#63655D"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          {text}
          <span style={{ opacity: 0.3, marginLeft: 6 }}>/</span>
        </span>
      ))}
    </>
  );
}

/** The marquee of real-world AI queries — list duplicated for a seamless loop. */
export default function Ticker() {
  return (
    <Reveal
      style={{
        borderTop: "1px solid rgba(255,255,255,0.06)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "18px 0",
        overflow: "hidden",
        background: "var(--bg-alt)",
      }}
    >
      <div className="ticker-track">
        <TickerList />
        <TickerList hidden />
      </div>
    </Reveal>
  );
}
