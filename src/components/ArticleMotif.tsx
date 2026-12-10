import type { Article } from "@/content/types";

/**
 * A small abstract diagram at the head of every article, keyed to its tag.
 *
 * The resources index was nine identical text cards, and each article opened
 * on a wall of prose. These give the eye somewhere to land and make the grid
 * scannable by *kind* before it is read.
 *
 * Hand-drawn in SVG rather than generated or stock: it costs a couple of
 * kilobytes, it is sharp at any size, it uses the real design tokens so it
 * can never drift from the palette, and each motif actually diagrams the
 * shape of the piece — a route for a guide, a ladder for a how-to, two
 * columns for a comparison. Decoration that means something is worth drawing;
 * decoration that does not is worth leaving out.
 *
 * Every one is aria-hidden. The heading underneath carries the meaning.
 */

type Tag = Article["tag"];

const INK = "var(--data-1)";
const GREY = "var(--data-3)";
const FAINT = "var(--data-track)";
const LIME = "var(--accent)";

function Guide() {
  // a route with waypoints — you are here, and here is the way
  return (
    <>
      <path
        d="M14 62 C 52 62, 58 22, 96 22 S 150 62, 188 62 S 236 24, 274 24"
        fill="none"
        stroke={GREY}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 7"
      />
      {[
        [14, 62],
        [96, 22],
        [188, 62],
      ].map(([cx, cy]) => (
        <circle key={`${cx}`} cx={cx} cy={cy} r="5" fill={FAINT} stroke={GREY} strokeWidth="2" />
      ))}
      <circle cx="274" cy="24" r="8" fill={LIME} stroke={INK} strokeWidth="2.5" />
    </>
  );
}

function HowTo({ variant }: { variant: number }) {
  // a ladder of steps, the last one reached; each how-to has its own count
  const n = [4, 5, 3][variant % 3];
  const gap = 14;
  const w = (272 - gap * (n - 1)) / n;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const h = 10 + (i * 54) / (n - 1);
        const last = i === n - 1;
        return (
          <rect
            key={i}
            x={14 + i * (w + gap)}
            y={88 - h}
            width={w}
            height={h}
            rx="4"
            fill={last ? LIME : FAINT}
            stroke={last ? INK : GREY}
            strokeWidth="2"
          />
        );
      })}
    </>
  );
}

function Comparison() {
  // two columns, one of them yours
  return (
    <>
      <rect x="18" y="16" width="120" height="72" rx="10" fill={FAINT} stroke={GREY} strokeWidth="2" />
      <rect x="162" y="16" width="120" height="72" rx="10" fill="none" stroke={INK} strokeWidth="2.5" />
      {[0, 1, 2].map((i) => (
        <rect key={`l${i}`} x="34" y={32 + i * 16} width={88 - i * 22} height="6" rx="3" fill={GREY} />
      ))}
      {[0, 1, 2].map((i) => (
        <rect
          key={`r${i}`}
          x="178"
          y={32 + i * 16}
          width={88 - i * 14}
          height="6"
          rx="3"
          fill={i === 0 ? LIME : INK}
        />
      ))}
    </>
  );
}

function Industry({ variant }: { variant: number }) {
  // a cluster of businesses; one gets named, a different one per article
  const flip = variant % 2 === 1;
  const named = [3, 1, 4][variant % 3];
  const nodes: [number, number, number][] = (
    [
      [52, 30, 7],
      [108, 64, 6],
      [160, 26, 6],
      [214, 58, 7],
      [262, 32, 6],
    ] as [number, number, number][]
  ).map(([x, y, r]) => [x, flip ? 94 - y : y, r]);
  return (
    <>
      {nodes.slice(0, -1).map(([x, y], i) => {
        const [nx, ny] = nodes[i + 1];
        return <line key={i} x1={x} y1={y} x2={nx} y2={ny} stroke={GREY} strokeWidth="1.75" />;
      })}
      {nodes.map(([cx, cy, r], i) =>
        i === named ? (
          <circle key={i} cx={cx} cy={cy} r={r + 3} fill={LIME} stroke={INK} strokeWidth="2.5" />
        ) : (
          <circle key={i} cx={cx} cy={cy} r={r} fill={FAINT} stroke={GREY} strokeWidth="2" />
        ),
      )}
    </>
  );
}

function Reference({ variant }: { variant: number }) {
  // a grid of defined terms, different ones looked up per article
  const lookedUp = [
    [2, 7],
    [4, 6],
    [0, 10],
  ][variant % 3];
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const lit = lookedUp.includes(i);
        return (
          <rect
            key={i}
            x={18 + col * 45}
            y={26 + row * 34}
            width="36"
            height="24"
            rx="5"
            fill={lit ? LIME : FAINT}
            stroke={lit ? INK : GREY}
            strokeWidth="2"
          />
        );
      })}
    </>
  );
}

const MOTIFS: Record<Tag, (props: { variant: number }) => React.ReactElement> = {
  GUIDE: Guide,
  "HOW-TO": HowTo,
  COMPARISON: Comparison,
  INDUSTRY: Industry,
  REFERENCE: Reference,
};

/**
 * `variant` picks one of a few drawings of the same motif, so two articles
 * with the same tag side by side don't look copy-pasted. Pass
 * `motifVariant(href)` from `@/content`: the card and the article's own head
 * then show the same drawing.
 */
export default function ArticleMotif({
  tag,
  variant = 0,
  className,
}: {
  tag: Tag;
  variant?: number;
  className?: string;
}) {
  const Motif = MOTIFS[tag] ?? Guide;
  return (
    <svg
      className={className ? `motif ${className}` : "motif"}
      viewBox="0 0 300 104"
      width="100%"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <Motif variant={variant} />
    </svg>
  );
}
