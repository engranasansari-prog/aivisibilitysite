import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import TradeIcon from "@/components/TradeIcon";
import { WHO_FOR } from "@/lib/content";

/**
 * "Who it's for": six kinds of owner, each beside a question their customers
 * really ask an assistant. The buyers are dentists and plumbers, not
 * marketers, and they decide in a glance whether a site is about them.
 */

export default function WhoItsFor() {
  return (
    <section className="who" aria-labelledby="who-title">
      <div className="home-sec-head">
        <div>
          <Eyebrow>Who it’s for</Eyebrow>
          <Reveal as="h2" id="who-title" className="home-h2">
            For businesses people ask AI about.
          </Reveal>
          <Reveal as="p" className="home-lede">
            If your customers might ask ChatGPT who to call, where to go or what to buy, you need to be in that answer.
          </Reveal>
        </div>
        <Link href="/for" className="link-quiet">
          See how it works for your trade&nbsp;→
        </Link>
      </div>
      <Stagger className="who-grid">
        {WHO_FOR.map((w) => (
          <Link key={w.name} href={w.href} className="who-card">
            <span className="who-icon">
              <TradeIcon name={w.icon} />
            </span>
            <span className="who-name">{w.name}</span>
            <span className="who-ask">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5 14 14" />
              </svg>
              <span>
                <span className="sr-only">Their customers ask: </span>“{w.ask}”
              </span>
            </span>
          </Link>
        ))}
      </Stagger>
    </section>
  );
}
