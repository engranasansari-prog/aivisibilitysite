import Link from "next/link";
import SpotIcon, { type SpotIconName } from "@/components/art/SpotIcon";
import Stagger from "@/components/motion/Stagger";
import { MONITOR, OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";
import { freeScanAsks } from "@/lib/scan/engine";
import PlanFinder from "./PlanFinder";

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

/** The four offers, a helper to pick one, then Monitor, the monthly plan. */
// A drawing per offer, so the four read apart at a glance.
const OFFER_ICON: Record<string, SpotIconName> = { scan: "gift", audit: "report", "done-for-you": "team", agency: "agency" };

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
              <SpotIcon name={OFFER_ICON[o.id] ?? "report"} size={56} className="offer-icon" />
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

      <div className="monitor-band" id="monitor">
        <div>
          <div className="offer-tag">{MONITOR.tag}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", margin: "8px 0 6px" }}>
            <h2 className="offer-name" style={{ margin: 0 }}>
              {MONITOR.name}
            </h2>
            <span className="offer-price" style={{ fontSize: 30 }}>
              {MONITOR.price}
            </span>
            <span className="offer-card-per" style={{ fontSize: 15 }}>
              {MONITOR.per}
            </span>
          </div>
          <p className="offer-pitch" style={{ margin: "0 0 18px", maxWidth: "52ch" }}>
            {MONITOR.pitch}
          </p>
          <Link href={MONITOR.href} className="btn btn-primary" data-umami-event="pricing-monitor" style={{ borderRadius: 12, padding: "13px 20px" }}>
            {MONITOR.cta}&nbsp;→
          </Link>
        </div>
        <ul className="offer-features">
          {MONITOR.features.map((f) => (
            <li key={f}>
              <CheckIcon />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
