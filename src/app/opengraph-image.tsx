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
            <svg width="38" height="38" viewBox="0 0 24 24">
              <path
                d="M12 2 C12 6.5 12.2 8.8 14 10 C15.2 11.8 17.5 12 22 12 C17.5 12 15.2 12.2 14 14 C12.2 15.2 12 17.5 12 22 C12 17.5 11.8 15.2 10 14 C8.8 12.2 6.5 12 2 12 C6.5 12 8.8 11.8 10 10 C11.8 8.8 12 6.5 12 2 Z"
                fill="#0B0C0D"
              />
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
