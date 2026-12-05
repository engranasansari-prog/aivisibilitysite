import type { Metadata } from "next";
import Link from "next/link";
import Via from "@/components/via/Via";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/** The 404: Via, holding a map, as lost as the visitor. */
export default function NotFound() {
  return (
    <div style={{ padding: "160px 28px 110px", maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
      <Via pose="lost" size={200} title="Via, holding a map and looking lost" style={{ margin: "0 auto" }} />
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "var(--muted)",
          marginTop: 18,
        }}
      >
        404 · Page not found
      </div>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          fontSize: "clamp(34px,5vw,56px)",
          lineHeight: 1,
          letterSpacing: "-0.035em",
          margin: "14px 0 0",
          color: "var(--fg)",
        }}
      >
        This page got lost.
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: "var(--muted)", margin: "16px auto 0", maxWidth: "44ch" }}>
        Even we can’t find it — and finding things is our whole job. Let’s get you somewhere useful.
      </p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 28 }}>
        <Link href="/#scan" className="btn btn-primary" style={{ borderRadius: 12, padding: "14px 22px" }}>
          Run a free scan
        </Link>
        <Link href="/" className="btn tier-cta-plain" style={{ borderRadius: 12, padding: "14px 22px" }}>
          Go to the homepage
        </Link>
      </div>
    </div>
  );
}
