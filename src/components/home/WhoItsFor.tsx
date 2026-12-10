import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import { WHO_FOR } from "@/lib/content";

/**
 * "Who it's for": six kinds of owner, each beside a question their customers
 * really ask an assistant. The buyers are dentists and plumbers, not
 * marketers, and they decide in a glance whether a site is about them.
 */

type IconName = (typeof WHO_FOR)[number]["icon"];

const ICONS: Record<IconName, string> = {
  // a molar
  tooth:
    "M7 3.5C4.8 3.5 3.5 5.4 3.5 7.7c0 2.4 1 4 1.6 6.3.5 2 .8 6.5 2.4 6.5 1.7 0 1.7-4.7 3-4.7h3c1.3 0 1.3 4.7 3 4.7 1.6 0 1.9-4.5 2.4-6.5.6-2.3 1.6-3.9 1.6-6.3 0-2.3-1.3-4.2-3.5-4.2-1.9 0-2.9 1.2-5 1.2S8.9 3.5 7 3.5z",
  // a wrench
  wrench: "M14.5 4.5a4.5 4.5 0 0 0-4.3 5.8L4 16.5a2.1 2.1 0 0 0 3 3l6.2-6.2a4.5 4.5 0 0 0 5.8-4.3l-2.6 2.6-2.8-.6-.6-2.8z",
  // the scales of justice
  scales: "M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0L5 7zM19 7l-3 6a3 3 0 0 0 6 0l-3-6z",
  // a cup with steam
  cup: "M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3",
  // a clinic with a cross
  clinic: "M4 20V8l8-4 8 4v12M2 20h20M12 9v6M9 12h6",
  // a shopping bag
  bag: "M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2",
};

function Icon({ name }: { name: IconName }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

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
        <Link href="/solutions" className="link-quiet">
          See how it works for your trade →
        </Link>
      </div>
      <Stagger className="who-grid">
        {WHO_FOR.map((w) => (
          <Link key={w.name} href={w.href} className="who-card">
            <span className="who-icon">
              <Icon name={w.icon} />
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
