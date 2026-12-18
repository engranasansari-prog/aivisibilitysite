import Link from "next/link";
import { OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";
import SpotIcon, { type SpotIconName } from "@/components/art/SpotIcon";

/**
 * The three prices, on the homepage: a visitor shouldn't have to leave it to
 * learn that the scan is free, the audit is $199 once and done-for-you is
 * $499 a month. Same offers as /pricing (OFFERS), shorter lists; agencies
 * get one line under them.
 */

const SHOWN = ["scan", "audit", "done-for-you"] as const;
const ICON: Record<(typeof SHOWN)[number], SpotIconName> = { scan: "gift", audit: "report", "done-for-you": "team" };
const PER: Record<string, string> = { "one-time": "paid once", "per month": "a month" };

const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 8.5l3 3 6-6.5" />
  </svg>
);

export default function PricingPreview() {
  const offers = SHOWN.map((id) => OFFERS.find((o) => o.id === id)!);
  const agency = OFFERS.find((o) => o.id === "agency")!;
  return (
    <section className="hm-band hm-band-white" aria-labelledby="pp-title">
      <div className="hm-wrap">
        <div className="hm-head">
          <h2 id="pp-title" className="hm-h2">
            Simple prices, in US dollars
          </h2>
          <p className="hm-lede">Start free. The audit is paid once. Only done-for-you is monthly, and you can cancel anytime.</p>
        </div>
        <div className="hm-prices">
          {offers.map((o) => (
            <div key={o.id} className={o.featured ? "hm-price hm-price-star" : "hm-price"}>
              {o.featured && <span className="hm-price-flag">Best place to start</span>}
              <div className="hm-price-top">
                <SpotIcon name={ICON[o.id as (typeof SHOWN)[number]]} size={60} className="hm-price-icon" />
                <h3>{o.name}</h3>
                <span className="hm-price-amount">
                  <span>{o.price}</span>
                  {PER[o.per] && <span className="hm-price-per">{PER[o.per]}</span>}
                </span>
                <p>{o.pitch}</p>
              </div>
              <ul>
                {o.features.slice(0, o.featured ? 5 : 4).map((f) => (
                  <li key={f}>
                    <Tick />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={o.href}
                className={o.featured ? "hm-btn hm-btn-ink hm-price-cta" : "hm-btn hm-btn-line hm-price-cta"}
                data-umami-event={`home-pricing-${o.id}`}
              >
                {o.cta}
              </Link>
              {o.id === "audit" && <span className="hm-price-fine">Full refund within {REFUND_DAYS} days, no questions asked.</span>}
            </div>
          ))}
        </div>
        <p className="hm-agency">
          <b>{agency.name}:</b> {agency.pitch} White-label audits for your clients, at wholesale prices.{" "}
          <Link href={agency.href} data-umami-event="home-pricing-agency">
            {agency.cta}
          </Link>
        </p>
      </div>
    </section>
  );
}
