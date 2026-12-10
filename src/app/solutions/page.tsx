import Link from "next/link";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, serviceCatalogueLd, serviceLd } from "@/lib/jsonld";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import SolutionsDiagram from "@/components/solutions/SolutionsDiagram";
import { SOLUTIONS } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions" },
  title: "Solutions",
  description:
    "Built for small businesses: dentists, plumbers, law firms, restaurants and shops. If your customers ask AI who to choose, we make sure you're the answer.",
};

export default function SolutionsPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Solutions", path: "/solutions" }]), serviceLd, serviceCatalogueLd]} />
      <div style={{ padding: "190px 28px 70px", maxWidth: 1200, margin: "0 auto" }}>
        <Eyebrow>Solutions</Eyebrow>
        <Reveal
          as="h1"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(42px,6vw,78px)",
            lineHeight: 0.98,
            letterSpacing: "-0.04em",
            margin: "22px 0 0",
            maxWidth: "15ch",
            color: "var(--fg)",
          }}
        >
          Built for small businesses.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19.5,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "52ch",
            margin: "22px 0 0",
          }}
        >
          Dentists, plumbers, law firms, restaurants and shops: if your customers ask an assistant
          who to choose, we make sure you’re the answer.
        </Reveal>
      </div>

      <div style={{ padding: "16px 28px 8px", maxWidth: 1200, margin: "0 auto" }}>
        <SolutionsDiagram />
      </div>

      <Stagger
        style={{
          padding: "40px 28px 110px",
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(330px,1fr))",
          gap: 16,
        }}
      >
        {SOLUTIONS.map((s) => (
          <div
            key={s.tag}
            id={s.slug}
            className="card card-hover"
            style={{
              padding: 34,
              display: "flex",
              flexDirection: "column",
              scrollMarginTop: 110,
            }}
          >
            <div
              style={{
                display: "inline-block",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "var(--accent-ink)",
                marginBottom: 14,
              }}
            >
              {s.tag}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: "-0.015em",
                margin: "0 0 10px",
                color: "var(--fg)",
              }}
            >
              {s.title}
            </h2>
            <p
              style={{
                color: "var(--muted)",
                fontSize: 15.5,
                lineHeight: 1.55,
                margin: "0 0 18px",
                flex: 1,
              }}
            >
              {s.body}
            </p>
            {s.trades && (
              <div className="sol-trades">
                {s.trades.map((t) => (
                  <Link key={t.href} href={t.href} className="tr-tool">
                    {t.text}&nbsp;→
                  </Link>
                ))}
              </div>
            )}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                fontSize: 14.5,
                fontWeight: 600,
                color: "var(--fg)",
                borderTop: "1px solid var(--border)",
                paddingTop: 16,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "var(--accent)",
                  flex: "none",
                }}
              />
              {s.win}
            </div>
          </div>
        ))}
      </Stagger>
    </>
  );
}
