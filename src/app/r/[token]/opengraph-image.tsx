import { ImageResponse } from "next/og";
import { readShare } from "@/lib/scan/share";
import { Brand, INK, LIME, MUTED, PAPER, shareFonts } from "@/lib/share-card";
import { SHARE_SIZE, SHARE_TYPE } from "@/lib/share-cards";
import { SITE_TAGLINE } from "@/lib/site";

export const alt = "A shared AI visibility result";
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

/**
 * The preview a shared result shows in WhatsApp, Slack or LinkedIn: the
 * score, the site, who was named. Drawn on request (each link is its own
 * result), so `next.config.ts` traces the fonts for this route.
 */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const s = readShare((await params).token);
  const live = s ? s.results.filter((r) => !r.inAudit && r.status !== "unavailable") : [];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, color: INK, fontFamily: "Hanken", padding: "54px 72px 74px", position: "relative" }}>
        <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: INK }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand />
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: MUTED }}>AI visibility result</div>
        </div>
        {s ? (
          <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
            <div style={{ display: "flex", alignItems: "flex-end", position: "relative" }}>
              <div style={{ position: "absolute", left: -10, right: -10, bottom: 30, height: 64, background: LIME, borderRadius: 10, display: "flex" }} />
              <div style={{ fontFamily: "Bricolage", fontSize: 210, fontWeight: 800, lineHeight: 1, letterSpacing: -8, display: "flex" }}>{String(s.score)}</div>
              <div style={{ fontFamily: "Bricolage", fontSize: 58, fontWeight: 800, marginBottom: 30, display: "flex" }}>/100</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 560 }}>
              <div style={{ fontFamily: "Bricolage", fontSize: 54, fontWeight: 800, letterSpacing: -1.5, display: "flex" }}>{s.domain.slice(0, 32)}</div>
              <div style={{ fontSize: 30, color: MUTED, lineHeight: 1.35, display: "flex" }}>
                {s.mentionCount > 0
                  ? `Named by ${live.map((r) => r.name).join(", ") || "the assistants checked"}${s.topCompetitors.length ? `, alongside ${s.topCompetitors.slice(0, 2).join(" and ")}` : ""}.`
                  : `Not named. ${live.map((r) => r.name).join(", ") || "The assistants"} recommended ${s.topCompetitors.slice(0, 2).join(" and ") || "others"} instead.`}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ fontFamily: "Bricolage", fontSize: 84, fontWeight: 800, letterSpacing: -3, display: "flex", textWrap: "balance" }}>{SITE_TAGLINE}</div>
        )}
        <div style={{ display: "flex", fontSize: 26, fontWeight: 600, color: MUTED }}>Scan your own business, free</div>
      </div>
    ),
    { ...SHARE_SIZE, fonts: await shareFonts() },
  );
}
