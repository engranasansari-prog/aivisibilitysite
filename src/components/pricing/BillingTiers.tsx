"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Stagger from "@/components/motion/Stagger";
import { EASE, prefersReducedMotion } from "@/components/motion/util";
import { PRICING_TIERS } from "@/lib/content";

const CheckIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flex: "none", marginTop: 2, opacity: 0.8 }}
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const toggleBtnStyle = (active: boolean): React.CSSProperties => ({
  position: "relative",
  zIndex: 1,
  border: "none",
  background: "transparent",
  borderRadius: 999,
  padding: "9px 18px",
  fontWeight: 600,
  fontSize: 14,
  cursor: "pointer",
  transition: `color .3s ${EASE}`,
  color: active ? "#0B0C0D" : "var(--muted)",
});

export default function BillingTiers() {
  const [annual, setAnnual] = useState(false);
  const mounted = useRef(false);

  // Cross-fade prices when the billing period flips (the prototype's
  // componentDidUpdate animation on [data-price]).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (prefersReducedMotion()) return;
    const prices = document.querySelectorAll<HTMLElement>("[data-price]");
    prices.forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 300, delay: i * 40, easing: EASE, fill: "backwards" },
      );
    });
  }, [annual]);

  return (
    <>
      <div style={{ textAlign: "center", padding: "0 28px" }}>
        <div
          style={{
            position: "relative",
            display: "inline-grid",
            gridTemplateColumns: "1fr 1fr",
            marginTop: 32,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 999,
            padding: 4,
          }}
        >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: 4,
            width: "calc(50% - 8px)",
            borderRadius: 999,
            background: "var(--accent)",
            boxShadow: "0 4px 18px -6px var(--accent)",
            transition: `transform .35s ${EASE}`,
            transform: annual ? "translateX(calc(100% + 8px))" : "translateX(0px)",
          }}
        />
        <button type="button" onClick={() => setAnnual(false)} style={toggleBtnStyle(!annual)}>
          Monthly
        </button>
        <button type="button" onClick={() => setAnnual(true)} style={toggleBtnStyle(annual)}>
          Annual · save 20%
        </button>
        </div>
        <div className="risk-row">
          {[
            "14-day free trial",
            "No credit card to start",
            "Cancel anytime, no notice",
            "No setup fees",
          ].map((r) => (
            <span key={r} className="risk-item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {r}
            </span>
          ))}
        </div>
      </div>

      <Stagger
        style={{
          padding: "44px 28px 60px",
          maxWidth: 1240,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))",
          gap: 16,
          alignItems: "start",
          textAlign: "left",
        }}
      >
        {PRICING_TIERS.map((t) => (
            <div
              key={t.name}
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                borderRadius: 24,
                padding: 32,
                ...(t.featured
                  ? {
                      background:
                        "linear-gradient(180deg, color-mix(in srgb, var(--accent) 9%, transparent), rgba(255,255,255,0.02))",
                      border: "1px solid color-mix(in srgb, var(--accent) 40%, transparent)",
                      boxShadow:
                        "0 0 70px -25px color-mix(in srgb, var(--accent) 50%, transparent)",
                    }
                  : {
                      background: "var(--card-bg)",
                      border: "1px solid rgba(255,255,255,0.09)",
                    }),
              }}
            >
              {t.featured && (
                <span
                  style={{
                    position: "absolute",
                    top: -11,
                    left: 32,
                    background: "var(--accent)",
                    color: "#0B0C0D",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    padding: "5px 12px",
                    borderRadius: 999,
                    boxShadow: "0 4px 18px -6px var(--accent)",
                  }}
                >
                  Most popular
                </span>
              )}
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: t.featured ? "var(--accent)" : "var(--muted-2)",
                }}
              >
                {t.tag}
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 26,
                  letterSpacing: "-0.02em",
                  margin: "10px 0 14px",
                  color: "var(--fg)",
                }}
              >
                {t.name}
              </h3>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span
                  data-price
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: 42,
                    color: "var(--fg)",
                  }}
                >
                  {t.custom ? t.priceLabel : `$${annual ? t.annual : t.monthly}`}
                </span>
                {!t.custom && (
                  <span style={{ fontSize: 15, color: "var(--muted-2)" }}>/mo</span>
                )}
              </div>
              <div style={{ fontSize: 13, color: "var(--muted-2)", margin: "4px 0 22px" }}>
                {t.custom ? t.subLabel : annual ? "billed annually" : "billed monthly"}
              </div>
              <Link
                href={t.ctaHref}
                className={
                  t.featured
                    ? "btn btn-primary"
                    : t.custom
                      ? "btn btn-outline btn-outline-strong hov-accent"
                      : "btn tier-cta-plain"
                }
                style={{
                  borderRadius: 12,
                  padding: "13px 20px",
                  marginBottom: 24,
                  ...(t.featured
                    ? { boxShadow: "0 8px 30px -10px var(--accent)" }
                    : null),
                }}
              >
                {t.cta}
              </Link>
              <ul
                style={{
                  color: "var(--body-muted)",
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {t.features.map((f) => (
                  <li
                    key={f}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "flex-start",
                      fontSize: 14.5,
                      lineHeight: 1.4,
                    }}
                  >
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>
          </div>
        ))}
      </Stagger>
    </>
  );
}
