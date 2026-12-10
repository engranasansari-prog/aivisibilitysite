import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import { OFFERS } from "@/lib/content";
import { REFUND_DAYS } from "@/lib/legal";

/**
 * The three prices, on the homepage: a visitor shouldn't have to leave it to
 * learn that the scan is free, the audit is $199 once and done-for-you is
 * $499 a month. Same offers as /pricing (OFFERS), shorter lists.
 */

const SHOWN = ["scan", "audit", "done-for-you"] as const;

const Check = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function PricingPreview() {
  const offers = SHOWN.map((id) => OFFERS.find((o) => o.id === id)!);
  return (
    <section className="pp" aria-labelledby="pp-title">
      <div className="home-sec-head pp-head">
        <div>
          <Eyebrow>Pricing</Eyebrow>
          <Reveal as="h2" id="pp-title" className="home-h2">
            Start free. Pay once for the full picture.
          </Reveal>
          <Reveal as="p" className="home-lede">
            No subscription unless you want us to do the fixing. Prices in US dollars.
          </Reveal>
        </div>
        <Link href="/pricing" className="link-quiet">
          Compare every plan&nbsp;→
        </Link>
      </div>
      <Stagger className="pp-grid">
        {offers.map((o) => (
          <div key={o.id} className={`offer-card pp-card${o.featured ? " offer-card-featured" : ""}`}>
            {o.featured && <span className="offer-flag">Best place to start</span>}
            <div className="offer-tag">{o.tag}</div>
            <h3 className="offer-name">{o.name}</h3>
            <div className="pp-price">
              <span className="offer-price">{o.price}</span>
              <span className="offer-card-per">{o.per}</span>
            </div>
            <p className="offer-pitch">{o.pitch}</p>
            <ul className="offer-features">
              {o.features.slice(0, 3).map((f) => (
                <li key={f}>
                  <Check />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href={o.href}
              className={o.featured ? "btn btn-primary pp-cta" : "btn tier-cta-plain pp-cta"}
              data-umami-event={`home-pricing-${o.id}`}
            >
              {o.cta}
            </Link>
          </div>
        ))}
      </Stagger>
      <p className="pp-fine">
        The audit comes with a {REFUND_DAYS}-day money-back guarantee. Done-for-you is month to month: cancel anytime.
      </p>
    </section>
  );
}
