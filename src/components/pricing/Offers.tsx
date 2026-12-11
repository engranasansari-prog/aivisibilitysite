import Link from "next/link";
import Stagger from "@/components/motion/Stagger";
import { MONITOR_SOON, OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";
import { freeScanAsks } from "@/lib/scan/engine";
import PlanFinder from "./PlanFinder";
import WaitlistForm from "./WaitlistForm";

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: 2, opacity: 0.8 }} aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const RISK = [
  "Free scan — no card",
  "Audit is one payment — nothing renews",
  `${REFUND_DAYS}-day money-back guarantee`,
  "Done-for-you is month to month",
];

/** The four things you can buy today, a helper to pick one, then the one that's coming. */
export default function Offers() {
  return (
    <>
      <div className="risk-row" style={{ justifyContent: "center", padding: "0 28px" }}>
        {RISK.map((r) => (
          <span key={r} className="risk-item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            {r}
          </span>
        ))}
      </div>

      <Stagger className="offer-grid">
        {OFFERS.map((o) => {
          const external = /^https?:\/\//.test(o.href);
          const ctaClass = o.featured ? "btn btn-primary" : "btn tier-cta-plain";
          return (
            <div key={o.id} id={o.id} className={`offer-card${o.featured ? " offer-card-featured" : ""}`}>
              {o.featured && <span className="offer-flag">Best place to start</span>}
              <div className="offer-tag">{o.tag}</div>
              <h2 className="offer-name">{o.name}</h2>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span className="offer-price">{o.price}</span>
                {o.per && (
                  <span className="offer-card-per" style={{ fontSize: 15 }}>
                    {o.per}
                  </span>
                )}
              </div>
              <p className="offer-pitch">{o.pitch}</p>
              {external ? (
                <a href={o.href} className={ctaClass} data-umami-event={`pricing-${o.id}`} style={{ borderRadius: 12, padding: "13px 20px", marginBottom: 24 }}>
                  {o.cta}
                </a>
              ) : (
                <Link href={o.href} className={ctaClass} data-umami-event={`pricing-${o.id}`} style={{ borderRadius: 12, padding: "13px 20px", marginBottom: 24 }}>
                  {o.cta}
                </Link>
              )}
              <ul className="offer-features">
                {o.features.map((f) => (
                  <li key={f}>
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>
              {o.id === "audit" && (
                <Link href="/sample-audit" className="offer-sample" data-umami-event="pricing-sample-audit">
                  See a complete sample audit&nbsp;→
                </Link>
              )}
            </div>
          );
        })}
      </Stagger>

      <PlanFinder asks={freeScanAsks()} />

      <div className="monitor-soon">
        <div>
          <div className="offer-tag">Coming soon</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", margin: "8px 0 6px" }}>
            <span className="offer-name" style={{ margin: 0 }}>
              {MONITOR_SOON.name}
            </span>
            <span style={{ color: "var(--muted)", fontSize: 15 }}>
              {MONITOR_SOON.price} {MONITOR_SOON.per}
            </span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: 15, lineHeight: 1.6, margin: 0, maxWidth: "52ch" }}>{MONITOR_SOON.pitch}</p>
        </div>
        <WaitlistForm />
      </div>
    </>
  );
}
