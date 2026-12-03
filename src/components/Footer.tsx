import Link from "next/link";
import { FOOTER_COLUMNS } from "@/lib/content";
import { BRAND, BRAND_SHORT } from "@/lib/theme";
import SparkMark from "./SparkMark";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid rgba(255,255,255,0.07)",
        padding: "72px 28px 0",
        background: "var(--bg-alt)",
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div className="footer-grid">
          <div className="footer-brand">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <SparkMark />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: 19,
                  color: "var(--fg)",
                }}
              >
                {BRAND}
              </span>
            </div>
            <p
              style={{
                color: "var(--muted-2)",
                fontSize: 15,
                lineHeight: 1.55,
                maxWidth: "34ch",
                margin: "0 0 16px",
              }}
            >
              Be the answer AI gives. AI visibility, AEO, GEO and local SEO for businesses of
              every size.
            </p>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                color: "var(--muted-3)",
                letterSpacing: "0.04em",
              }}
            >
              US-based · Expanding to EU &amp; Australia
            </div>
            <NewsletterForm />
          </div>
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "var(--muted-3)",
                  marginBottom: 16,
                }}
              >
                {col.title}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                {col.links.map((l) => (
                  <Link key={l.text} href={l.href} className="footer-link">
                    {l.text}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
            marginTop: 56,
            paddingTop: 24,
            borderTop: "1px solid rgba(255,255,255,0.07)",
            color: "var(--muted-3)",
            fontSize: 13,
          }}
        >
          <span>© 2026 {BRAND}. All rights reserved.</span>
          <div style={{ display: "flex", gap: 20 }}>
            <Link href="/privacy" className="footer-legal-link">
              Privacy
            </Link>
            <Link href="/terms" className="footer-legal-link">
              Terms
            </Link>
            <Link href="/security" className="footer-legal-link">
              Security
            </Link>
          </div>
        </div>
        <div className="footer-giant" aria-hidden="true">
          {BRAND_SHORT}
          <span className="footer-giant-ai">AI</span>
        </div>
      </div>
    </footer>
  );
}
