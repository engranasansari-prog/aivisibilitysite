/* eslint-disable @next/next/no-img-element -- these pictures are drawn by ImageResponse (Satori), which places a plain <img>; next/image means nothing here */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { ImageResponse } from "next/og";
import TradeArt, { type TradeArtName } from "@/components/art/TradeArt";
import { OFFERS } from "@/lib/content";
import { TRADES } from "@/lib/hero-trades";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";
import { SHARE_SIZE, type ShareArt, type ShareCard } from "@/lib/share-cards";
import { markSvgDocument } from "@/lib/brand-mark";
import { BRAND } from "@/lib/theme";
import { viaSvgDocument, type ViaPose } from "@/lib/via";

/**
 * Draws a page's share card (1200×630) in the site's look: warm paper, ink
 * type in the site's own fonts, white sticker cards with an ink outline and
 * a hard ink shadow, lime only as a highlighter. The words are on the left,
 * the page's picture on the right: Via, a trade's drawing, the offers, the
 * three steps, the sample audit, or (home) an AI answer that names you.
 *
 * Each page's `opengraph-image.tsx` calls `shareImage(card)` with its card
 * from `share-cards.ts`. They are drawn once, at build: only the shared scan
 * result's picture (`/r/[token]`) is drawn on request, which is why
 * `next.config.ts` traces the fonts for that route.
 */

export const INK = "#0f172a";
export const MUTED = "#475569";
export const PAPER = "#f8fafc";
export const LIME = "#c4b5fd";
export const LIME_SOFT = "#ede9fe";
const WHITE = "#ffffff";
const FAINT = "rgba(15, 23, 42,0.08)";

/* ---------- fonts: the site's own, from the files the audit PDF uses ---------- */

type Font = { name: string; data: Buffer; weight: 400 | 600 | 700 | 800; style: "normal" };
const FONT_DIR = join(process.cwd(), "src/lib/pdf/fonts");
const FONT_FILES = [
  ["Bricolage", "BricolageGrotesque-ExtraBold.ttf", 800],
  ["Hanken", "HankenGrotesk-Regular.ttf", 400],
  ["Hanken", "HankenGrotesk-SemiBold.ttf", 600],
  ["Hanken", "HankenGrotesk-Bold.ttf", 700],
] as const;
let fonts: Promise<Font[]> | undefined;

export function shareFonts(): Promise<Font[]> {
  fonts ??= Promise.all(
    FONT_FILES.map(async ([name, file, weight]) => ({
      name,
      data: await readFile(join(FONT_DIR, file)),
      weight,
      style: "normal" as const,
    })),
  );
  return fonts;
}

/* ---------- SVG drawings as pictures Satori can place ---------- */

const SVG_NS = "http://www.w3.org/2000/svg";
const KEEP_CASE = new Set(["viewBox", "preserveAspectRatio"]);
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const attrName = (k: string) =>
  k === "className" ? "class" : KEEP_CASE.has(k) || k.includes("-") ? k : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** React-drawn SVG (the trade drawings) to markup. Plain shapes only: no style objects, no hooks. */
function markup(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return escape(String(node));
  if (Array.isArray(node)) return node.map(markup).join("");
  if (!isValidElement(node)) return "";
  const { type, props } = node as ReactElement<Record<string, unknown>>;
  if (type === Fragment) return markup(props.children as ReactNode);
  if (typeof type === "function") return markup((type as (p: object) => ReactNode)(props));
  if (typeof type !== "string") return "";
  const attrs = Object.entries(props)
    .filter(([k, v]) => k !== "children" && (typeof v === "string" || typeof v === "number"))
    .map(([k, v]) => ` ${attrName(k)}="${escape(String(v))}"`)
    .join("");
  return `<${type}${attrs}>${markup(props.children as ReactNode)}</${type}>`;
}

const dataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

const via = (pose: ViaPose, size: number) => dataUri(viaSvgDocument(pose, size));

function trade(name: TradeArtName, size: number) {
  const svg = TradeArt({ name, size }) as ReactElement<Record<string, unknown>>;
  return dataUri(markup(cloneElement(svg, { xmlns: SVG_NS, "aria-hidden": undefined, focusable: undefined })));
}

function ring(score: number, size: number) {
  const c = 2 * Math.PI * 50;
  return dataUri(
    `<svg xmlns="${SVG_NS}" viewBox="0 0 120 120" width="${size}" height="${size}">` +
      `<circle cx="60" cy="60" r="50" fill="none" stroke="${FAINT}" stroke-width="13"/>` +
      `<circle cx="60" cy="60" r="50" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" ` +
      `stroke-dasharray="${((score / 100) * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 60 60)"/></svg>`,
  );
}

/* ---------- the pieces ---------- */

const sticker = (shadow = 10) => ({
  background: WHITE,
  border: `4px solid ${INK}`,
  boxShadow: `${shadow}px ${shadow}px 0 ${INK}`,
});

/** The logo, as the menu shows it (a lime sticker tile holding the bubble), and the name: top left of every card. */
export function Brand() {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <div
        style={{
          display: "flex",
          width: 60,
          height: 60,
          borderRadius: 18,
          background: LIME,
          border: `3px solid ${INK}`,
          boxShadow: `4px 4px 0 ${INK}`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img src={dataUri(markSvgDocument(54, INK))} width={54} height={54} alt="" />
      </div>
      <div style={{ display: "flex", marginLeft: 18, fontFamily: "Bricolage", fontWeight: 800, fontSize: 36, letterSpacing: -0.5 }}>
        {BRAND}
      </div>
    </div>
  );
}

function titleSize(title: string) {
  if (title.length <= 30) return 76;
  if (title.length <= 44) return 66;
  if (title.length <= 62) return 58;
  return 50;
}

function ViaArt({ pose }: { pose: ViaPose }) {
  return (
    <div style={{ display: "flex", position: "relative", width: 420, height: 420 }}>
      <div style={{ display: "flex", position: "absolute", left: 30, top: 34, width: 360, height: 360, borderRadius: 999, background: LIME_SOFT }} />
      <img src={via(pose, 380)} width={380} height={380} alt="" style={{ position: "absolute", left: 20, top: 16 }} />
    </div>
  );
}

function TradeOne({ name }: { name: TradeArtName }) {
  return (
    <div style={{ display: "flex", position: "relative", width: 420, height: 420 }}>
      <img src={trade(name, 380)} width={380} height={380} alt="" style={{ position: "absolute", left: 30, top: 6 }} />
      <img src={via("wave", 170)} width={170} height={170} alt="" style={{ position: "absolute", left: -18, top: 262 }} />
    </div>
  );
}

function TradeGrid({ names }: { names: TradeArtName[] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", width: 404, gap: 16 }}>
      {names.map((n) => (
        <div key={n} style={{ display: "flex", ...sticker(7), borderRadius: 30, width: 194, height: 194, alignItems: "center", justifyContent: "center" }}>
          <img src={trade(n, 168)} width={168} height={168} alt="" />
        </div>
      ))}
    </div>
  );
}

/** The home page's point in one picture: the answer after the fix, yours named second. */
function Answer() {
  const t = TRADES.find((x) => x.ask.includes("roofer")) ?? TRADES[0];
  const rows = [t.others[0].name, t.you, t.others[1].name];
  return (
    <div style={{ display: "flex", position: "relative", width: 440, height: 440, alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 410, ...sticker(12), borderRadius: 30, padding: "24px 24px 20px", transform: "rotate(-2deg)" }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ display: "flex", background: INK, color: WHITE, fontSize: 24, fontWeight: 600, padding: "11px 20px", borderRadius: "22px 22px 6px 22px" }}>
            {t.ask}
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 19, color: MUTED, textWrap: "balance" }}>{t.lead}</div>
        {rows.map((name, i) => {
          const you = i === 1;
          return (
            <div key={name} style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
              <div
                style={{
                  display: "flex",
                  width: 32,
                  height: 32,
                  borderRadius: 999,
                  border: `3px solid ${INK}`,
                  background: you ? LIME : WHITE,
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                {String(i + 1)}
              </div>
              <div style={{ display: "flex", marginLeft: 12, fontSize: 25, fontWeight: 700, padding: "1px 10px", borderRadius: 7, background: you ? LIME : WHITE }}>
                {name}
              </div>
            </div>
          );
        })}
        <div style={{ display: "flex", marginTop: 18, fontSize: 17, color: MUTED }}>Example: every name here is made up.</div>
      </div>
      <img src={via("wave", 150)} width={150} height={150} alt="" style={{ position: "absolute", right: -26, bottom: -14 }} />
    </div>
  );
}

/** Under each offer's name: how long the free one takes, how often the others are paid. */
const PER: Record<string, string> = { free: "About 30 seconds", "one-time": "Paid once", "per month": "A month" };

function Prices() {
  const rows = OFFERS.filter((o) => o.priceValue !== null);
  return (
    <div style={{ display: "flex", flexDirection: "column", width: 410, gap: 20 }}>
      {rows.map((o) => {
        const star = o.featured === true;
        return (
          <div
            key={o.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              ...sticker(star ? 10 : 7),
              borderRadius: 24,
              padding: "16px 22px",
              ...(star ? { transform: "rotate(-1.5deg)" } : {}),
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 25, fontWeight: 700 }}>{o.name}</div>
              <div style={{ display: "flex", fontSize: 19, color: MUTED, marginTop: 2 }}>{PER[o.per] ?? o.per}</div>
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Bricolage",
                fontWeight: 800,
                fontSize: 46,
                letterSpacing: -1,
                padding: "0 10px",
                borderRadius: 9,
                background: star ? LIME : WHITE,
              }}
            >
              {o.price}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Steps() {
  const audit = OFFERS.find((o) => o.id === "audit")!;
  const steps = [
    { title: "Scan", tag: "Free, 30 seconds" },
    { title: "Audit", tag: `${audit.price}, paid once` },
    { title: "Fix", tag: "Yourself, or with us" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", width: 400, gap: 20 }}>
      {steps.map((s, i) => (
        <div key={s.title} style={{ display: "flex", alignItems: "center", ...sticker(7), borderRadius: 24, padding: "14px 20px", marginLeft: i * 18 }}>
          <div
            style={{
              display: "flex",
              width: 60,
              height: 60,
              borderRadius: 999,
              border: `3px solid ${INK}`,
              background: LIME,
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Bricolage",
              fontWeight: 800,
              fontSize: 32,
            }}
          >
            {String(i + 1)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 18 }}>
            <div style={{ display: "flex", fontFamily: "Bricolage", fontWeight: 800, fontSize: 36, letterSpacing: -0.5 }}>{s.title}</div>
            <div style={{ display: "flex", fontSize: 20, color: MUTED }}>{s.tag}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** The sample audit, as on the home page: its score and who gets named. */
function Audit() {
  const a = SAMPLE_AUDIT;
  const voice = [...a.shareOfVoice.filter((v) => !v.self).slice(0, 3), ...a.shareOfVoice.filter((v) => v.self)];
  const max = Math.max(1, ...voice.map((v) => v.answers));
  return (
    <div style={{ display: "flex", flexDirection: "column", width: 420, ...sticker(12), borderRadius: 30, padding: "22px 26px", transform: "rotate(-1.5deg)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", fontSize: 18, color: MUTED }}>AI Visibility Audit</div>
        <div style={{ display: "flex", fontSize: 16, fontWeight: 700, background: LIME_SOFT, borderRadius: 999, padding: "5px 12px" }}>Sample</div>
      </div>
      <div style={{ display: "flex", marginTop: 4, fontFamily: "Bricolage", fontWeight: 800, fontSize: 27, letterSpacing: -0.5 }}>{a.brand}</div>
      <div style={{ display: "flex", alignItems: "center", marginTop: 14 }}>
        <div style={{ display: "flex", position: "relative", width: 112, height: 112, alignItems: "center", justifyContent: "center" }}>
          <img src={ring(a.score, 112)} width={112} height={112} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
          <div style={{ display: "flex", fontFamily: "Bricolage", fontWeight: 800, fontSize: 40 }}>{String(a.score)}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 18 }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 700 }}>{`${a.score} out of 100`}</div>
          <div style={{ display: "flex", fontSize: 18, color: MUTED }}>{`${a.answersRead} answers read`}</div>
        </div>
      </div>
      <div style={{ display: "flex", marginTop: 14, fontSize: 18, fontWeight: 700 }}>Who gets named</div>
      {voice.map((v) => (
        <div key={v.name} style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
          <div style={{ display: "flex", width: 160, fontSize: 16, fontWeight: v.self ? 700 : 400 }}>
            {v.self ? `${v.name.split(" ")[0]} (you)` : v.name}
          </div>
          <div style={{ display: "flex", flex: 1, height: 14, borderRadius: 7, background: FAINT }}>
            <div style={{ display: "flex", width: `${Math.round((v.answers / max) * 100)}%`, height: 14, borderRadius: 7, background: v.self ? LIME : INK, border: v.self ? `2px solid ${INK}` : "none" }} />
          </div>
          <div style={{ display: "flex", width: 34, justifyContent: "flex-end", fontSize: 16, fontWeight: 700 }}>{String(v.answers)}</div>
        </div>
      ))}
    </div>
  );
}

function Art({ art }: { art: ShareArt }) {
  switch (art.kind) {
    case "answer":
      return <Answer />;
    case "via":
      return <ViaArt pose={art.pose} />;
    case "trade":
      return <TradeOne name={art.name} />;
    case "trades":
      return <TradeGrid names={art.names} />;
    case "prices":
      return <Prices />;
    case "steps":
      return <Steps />;
    case "audit":
      return <Audit />;
  }
}

function Card({ kicker, title, line, art }: ShareCard) {
  const size = titleSize(title);
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, color: INK, fontFamily: "Hanken", position: "relative" }}>
      <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: INK }} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 690, padding: "54px 0 74px 64px" }}>
        <Brand />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ display: "flex", background: LIME_SOFT, borderRadius: 999, padding: "9px 20px", fontSize: 26, fontWeight: 700 }}>{kicker}</div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontFamily: "Bricolage",
              fontWeight: 800,
              fontSize: size,
              lineHeight: 1.03,
              letterSpacing: size >= 66 ? -2 : -1.5,
              textWrap: "balance",
            }}
          >
            {title}
          </div>
          {line ? <div style={{ display: "flex", marginTop: 20, fontSize: 28, lineHeight: 1.35, color: MUTED, textWrap: "balance" }}>{line}</div> : null}
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", padding: "0 44px 14px 0" }}>
        <Art art={art} />
      </div>
    </div>
  );
}

export async function shareImage(card: ShareCard): Promise<ImageResponse> {
  return new ImageResponse(<Card {...card} />, { ...SHARE_SIZE, fonts: await shareFonts() });
}
