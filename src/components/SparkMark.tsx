type Props = {
  /** Pixel size of the rounded tile. */
  size?: number;
  /** Animate the mark (nav/footer only — off inside the OG image). */
  animated?: boolean;
};

/**
 * The SeenVia AI mark: a confident V — for "Via" — holding a single point
 * in its field. The V is the brand letter; the dot is you, held in view.
 *
 * Deliberately not a four-point sparkle (the generic "AI logo"), not an eye
 * (reads as surveillance), and not radiating corner arcs (reads as RSS).
 */
export default function SparkMark({ size = 29, animated = true }: Props) {
  const inner = Math.round(size * 0.62);
  return (
    <span
      className={animated ? "mark mark-animated" : "mark"}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.31),
        background: "var(--accent)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 0 18px -2px var(--accent)",
        flex: "none",
      }}
    >
      <svg width={inner} height={inner} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 5.5 L12 19 L20 5.5"
          fill="none"
          stroke="#0B0C0D"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle className="mark-dot" cx="12" cy="7.5" r="2.8" fill="#0B0C0D" />
      </svg>
    </span>
  );
}
