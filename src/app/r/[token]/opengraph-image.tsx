import { ImageResponse } from "next/og";
import { readShare } from "@/lib/scan/share";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const alt = "A shared AI visibility result";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#15171C";
const MUTED = "#5B6069";
const LIME = "#C8FF4D";
const PAPER = "#F7F5F0";

/** The preview a shared result shows in WhatsApp, Slack or LinkedIn: the score, the site, who was named. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const s = readShare((await params).token);
  const live = s ? s.results.filter((r) => !r.inAudit && r.status !== "unavailable") : [];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: LIME, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="32" height="32" viewBox="0 0 24 24">
              <path d="M4 5.5 L12 19 L20 5.5" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="12" cy="7.5" r="2.8" fill={INK} />
            </svg>
          </div>
          <div style={{ color: INK, fontSize: 34, fontWeight: 800, display: "flex" }}>{SITE_NAME}</div>
          <div style={{ marginLeft: "auto", color: MUTED, fontSize: 24, display: "flex" }}>AI visibility result</div>
        </div>
        {s ? (
          <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
            <div style={{ display: "flex", alignItems: "flex-end", position: "relative" }}>
              <div style={{ position: "absolute", left: -8, right: -8, bottom: 26, height: 62, background: LIME, borderRadius: 8, display: "flex" }} />
              <div style={{ fontSize: 200, fontWeight: 800, color: INK, lineHeight: 1, letterSpacing: -8, display: "flex" }}>{String(s.score)}</div>
              <div style={{ fontSize: 56, fontWeight: 700, color: INK, marginBottom: 26, display: "flex" }}>/100</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 560 }}>
              <div style={{ fontSize: 54, fontWeight: 800, color: INK, letterSpacing: -1.5, display: "flex" }}>{s.domain.slice(0, 32)}</div>
              <div style={{ fontSize: 30, color: MUTED, lineHeight: 1.35, display: "flex" }}>
                {s.mentionCount > 0
                  ? `Named by ${live.map((r) => r.name).join(", ") || "the assistants checked"}${s.topCompetitors.length ? `, alongside ${s.topCompetitors.slice(0, 2).join(" and ")}` : ""}.`
                  : `Not named. ${live.map((r) => r.name).join(", ") || "The assistants"} recommended ${s.topCompetitors.slice(0, 2).join(" and ") || "others"} instead.`}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 84, fontWeight: 800, color: INK, letterSpacing: -3, display: "flex" }}>Be the answer AI gives.</div>
        )}
        <div style={{ display: "flex", color: MUTED, fontSize: 24 }}>{`Scan your own business free · ${new URL(SITE_URL).host}`}</div>
      </div>
    ),
    size,
  );
}
