import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import AnswerMosaic from "@/components/company/AnswerMosaic";
import BrandFacts from "@/components/company/BrandFacts";
import Stagger from "@/components/motion/Stagger";
import { VALUES } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/company" },
  title: "Company & Brand Facts",
  description:
    "We help businesses stay findable in the age of AI answers. US-based, expanding to EU and Australia. Citable facts, boilerplate and what we do not claim.",
};

export default function CompanyPage() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Company", path: "/company" }])]} />
      <div style={{ padding: "190px 28px 70px", maxWidth: 960, margin: "0 auto" }}>
        <Eyebrow>Company</Eyebrow>
        <Reveal
          as="h1"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(38px,5.4vw,70px)",
            lineHeight: 0.99,
            letterSpacing: "-0.04em",
            margin: "22px 0 0",
            textWrap: "balance",
            color: "var(--fg)",
          }}
        >
          We help businesses stay <span className="gradient-text-2">findable</span> in the age of
          AI answers.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19.5,
            lineHeight: 1.6,
            color: "var(--muted)",
            margin: "26px 0 0",
            maxWidth: "60ch",
          }}
        >
          Search is being rewritten. The winners won’t be whoever ranks first on a page of links —
          they’ll be whoever the assistant names, trusts and cites. We exist to make sure that’s
          you, no matter your size or industry.
        </Reveal>
      </div>

      {/* What we actually do, shown — not an empty photo dropzone */}
      <div style={{ padding: "16px 28px 44px", maxWidth: 1060, margin: "0 auto" }}>
        <AnswerMosaic />
      </div>

      {/* An honest statement of where we are, in place of borrowed credibility */}
      <div style={{ padding: "0 28px 60px", maxWidth: 960, margin: "0 auto" }}>
        <Reveal
          style={{
            border: "1px solid color-mix(in srgb, var(--accent-ink) 22%, transparent)",
            borderRadius: 22,
            padding: 38,
            background:
              "linear-gradient(180deg, color-mix(in srgb, var(--accent-soft) 22%, transparent), var(--surface-1))",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--accent-ink)",
              marginBottom: 14,
            }}
          >
            Where we are today
          </div>
          <p
            style={{
              color: "var(--body-muted)",
              fontSize: 17,
              lineHeight: 1.7,
              margin: "0 0 16px",
              maxWidth: "70ch",
            }}
          >
            We&rsquo;re early. SeenVia AI is a new company, and we&rsquo;d rather tell you that
            than dress up a handful of pilots as a decade of case studies. What we have is a
            method we can show you in full, a scan that returns evidence you can check line by
            line, and prices that don&rsquo;t require a conversation with sales to discover.
          </p>
          <p
            style={{
              color: "var(--body-muted)",
              fontSize: 17,
              lineHeight: 1.7,
              margin: 0,
              maxWidth: "70ch",
            }}
          >
            If being an early customer is a risk, it&rsquo;s one we try to price and structure
            fairly: start free, cancel whenever, and keep your baseline either way. When we have
            results worth quoting, they&rsquo;ll be real ones, with real names attached.
          </p>
        </Reveal>
      </div>

      {/* values */}
      <Stagger
        style={{
          padding: "16px 28px 44px",
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
          gap: 16,
        }}
      >
        {VALUES.map((v) => (
          <div key={v.num} className="card card-hover">
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--accent-ink)" }}>
              [ {v.num} ]
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 21,
                margin: "16px 0 8px",
                color: "var(--fg)",
              }}
            >
              {v.title}
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 15.5, lineHeight: 1.55, margin: 0 }}>
              {v.body}
            </p>
          </div>
        ))}
      </Stagger>

      {/* where we're headed */}
      <div style={{ padding: "20px 28px 110px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal
          className="panel-pad"
          style={{
            position: "relative",
            background: "var(--surface-1)",
            border: "1px solid var(--border-soft)",
            borderRadius: 28,
            overflow: "hidden",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -160,
              right: -100,
              width: 600,
              height: 400,
              background:
                "radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-soft) 34%, transparent), transparent 65%)",
            }}
          />
          <div style={{ position: "relative" }}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11.5,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "var(--accent-ink)",
                marginBottom: 14,
              }}
            >
              Where we’re headed
            </div>
            <Reveal
              as="h2"
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "clamp(26px,3.4vw,42px)",
                letterSpacing: "-0.03em",
                color: "var(--fg)",
                margin: "0 0 36px",
                maxWidth: "20ch",
              }}
            >
              Starting in the US. Expanding to the world.
            </Reveal>
            <Stagger
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
                gap: 24,
              }}
            >
              {[
                {
                  when: "NOW",
                  place: "United States",
                  body: "Serving US businesses of every size with transparent USD pricing.",
                  active: true,
                },
                {
                  when: "NEXT",
                  place: "Europe",
                  body: "Localized visibility across EU languages, models and regulation.",
                  active: false,
                },
                {
                  when: "THEN",
                  place: "Australia",
                  body: "Bringing AI visibility to APAC businesses and local search.",
                  active: false,
                },
              ].map((col) => (
                <div
                  key={col.when}
                  style={{
                    borderTop: col.active
                      ? "1px solid color-mix(in srgb, var(--accent-ink) 42%, transparent)"
                      : "1px solid var(--border-soft)",
                    paddingTop: 18,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      color: col.active ? "var(--accent-ink)" : "var(--muted-2)",
                    }}
                  >
                    {col.when}
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 22,
                      color: "var(--fg)",
                      margin: "8px 0",
                    }}
                  >
                    {col.place}
                  </h3>
                  <p style={{ color: "var(--muted)", fontSize: 14.5, lineHeight: 1.5, margin: 0 }}>
                    {col.body}
                  </p>
                </div>
              ))}
            </Stagger>
          </div>
        </Reveal>
      </div>

      {/* Citable facts — folded in from the old /press page. Separating them
          split the company's story across two URLs for no benefit. */}
      <div className="band band-sunk" style={{ padding: "88px 28px 96px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <BrandFacts />
        </div>
      </div>
    </>
  );
}
