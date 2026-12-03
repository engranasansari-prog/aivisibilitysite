import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import { VALUES } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/company" },
  title: "Company",
  description:
    "We help businesses stay findable in the age of AI answers. US-based, expanding to EU and Australia.",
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

      {/* photo placeholder */}
      <div style={{ padding: "20px 28px 50px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal
          style={{
            position: "relative",
            height: "clamp(260px,38vw,440px)",
            borderRadius: 28,
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(255,255,255,0.02)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 14,
              border: "1.5px dashed rgba(255,255,255,0.12)",
              borderRadius: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
            }}
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#63655D"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.5-3.5L7 22" />
            </svg>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--muted-3)",
                textAlign: "center",
                padding: "0 16px",
              }}
            >
              Drop a team or office photo
            </span>
          </div>
        </Reveal>
      </div>

      {/* An honest statement of where we are, in place of borrowed credibility */}
      <div style={{ padding: "0 28px 60px", maxWidth: 960, margin: "0 auto" }}>
        <Reveal
          style={{
            border: "1px solid color-mix(in srgb, var(--accent) 24%, transparent)",
            borderRadius: 22,
            padding: 38,
            background:
              "linear-gradient(180deg, color-mix(in srgb, var(--accent) 5%, transparent), rgba(255,255,255,0.015))",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--accent)",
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
          padding: "20px 28px 50px",
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
          gap: 16,
        }}
      >
        {VALUES.map((v) => (
          <div key={v.num} className="card card-hover">
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--accent)" }}>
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
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.1)",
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
                "radial-gradient(ellipse at center, color-mix(in srgb, var(--accent) 12%, transparent), transparent 65%)",
            }}
          />
          <div style={{ position: "relative" }}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11.5,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "var(--accent)",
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
                      ? "1px solid color-mix(in srgb, var(--accent) 60%, transparent)"
                      : "1px solid rgba(255,255,255,0.15)",
                    paddingTop: 18,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      color: col.active ? "var(--accent)" : "var(--muted-2)",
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
    </>
  );
}
