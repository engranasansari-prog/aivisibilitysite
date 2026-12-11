import Link from "next/link";
import TradeArt from "@/components/art/TradeArt";
import Via from "@/components/via/Via";
import { WHO_FOR } from "@/lib/content";

/**
 * "Made for local businesses": the seven trades with a page of their own,
 * each drawn and paired with a question its customers really ask an
 * assistant, and an eighth card for everyone else. The buyers are dentists
 * and plumbers, not marketers, and they decide in a glance whether a site
 * is about them.
 */

export default function WhoItsFor() {
  return (
    <section className="hm-band" aria-labelledby="who-title">
      <div className="hm-wrap">
        <div className="hm-head">
          <h2 id="who-title" className="hm-h2">
            Made for local businesses
          </h2>
          <p className="hm-lede">If your customers ask an assistant before they call, this is for you.</p>
        </div>
        <div className="hm-trades">
          {WHO_FOR.map((w) => (
            <Link key={w.slug} href={`/for/${w.slug}`} className="hm-trade" data-umami-event="home-trade" data-umami-event-trade={w.slug}>
              <TradeArt name={w.slug} className="hm-trade-art" />
              <h3 className="hm-trade-name">{w.name}</h3>
              <p className="hm-trade-ask">
                <span className="sr-only">Their customers ask: </span>“{w.ask}”
              </p>
            </Link>
          ))}
          <div className="hm-trade-any">
            <Via pose="wave" size={86} className="hm-trade-via" />
            <p>Something else? The free scan works for any business with a website.</p>
            <a href="#scan" className="hm-btn hm-btn-ink">
              Scan yours
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
