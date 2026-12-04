import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — Be the answer AI gives.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#08090B",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -260,
            left: 300,
            width: 600,
            height: 500,
            background:
              "radial-gradient(ellipse at center, rgba(198,255,74,0.28), rgba(198,255,74,0) 65%)",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginBottom: 48,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: "#C6FF4A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 5.5 L12 19 L20 5.5"
                fill="none"
                stroke="var(--on-accent)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="7.5" r="2.8" fill="var(--on-accent)" />
            </svg>
          </div>
          <div style={{ color: "#F2F3EE", fontSize: 52, fontWeight: 800, display: "flex" }}>
            {SITE_NAME}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            color: "#F2F3EE",
            fontSize: 92,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: -4,
            textAlign: "center",
          }}
        >
          <div style={{ display: "flex" }}>
            Be the&nbsp;<span style={{ color: "#C6FF4A" }}>answer</span>
          </div>
          <div style={{ display: "flex" }}>AI gives.</div>
        </div>
        <div
          style={{
            marginTop: 44,
            color: "#9A9C92",
            fontSize: 28,
            display: "flex",
          }}
        >
          AI visibility · AEO · GEO · AI SEO · Local
        </div>
      </div>
    ),
    size,
  );
}
