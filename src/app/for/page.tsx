import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import TradeIcon from "@/components/TradeIcon";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import { INDUSTRIES } from "@/lib/industries";
import { breadcrumbLd } from "@/lib/jsonld";

const DESCRIPTION =
  "AI visibility by trade: what customers of dentists, plumbers, lawyers, restaurants, clinics, real estate agents and roofers ask ChatGPT and Gemini, and what decides who gets named.";

export const metadata: Metadata = {
  title: "AI visibility for your trade",
  description: DESCRIPTION,
  alternates: { canonical: "/for" },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function IndustriesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Industries", path: "/for" },
        ])}
      />
      <section className="tl-hero tr-index-hero">
        <Eyebrow>Industries</Eyebrow>
        <Reveal as="h1" className="tl-h1">
          What AI tells your customers, trade by trade.
        </Reveal>
        <Reveal as="p" className="tl-lede">
          A dentist, a roofer and a restaurant get asked very different questions, and the answers draw on different
          websites. Pick yours to see what people ask, what decides who gets named, and what to fix first.
        </Reveal>
      </section>
      <section className="tr-section tr-last tr-index" aria-label="Trades">
        <div className="who-grid tr-index-grid">
          {INDUSTRIES.map((i) => (
            <Link key={i.slug} href={`/for/${i.slug}`} className="who-card">
              <span className="who-icon">
                <TradeIcon name={i.icon} />
              </span>
              <span className="who-name">{cap(i.name)}</span>
              <span className="who-ask">
                <span>
                  <span className="sr-only">Their customers ask: </span>“{i.asks[0]}”
                </span>
              </span>
            </Link>
          ))}
          <Link href="/#scan" className="who-card tr-any">
            <span className="who-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" />
              </svg>
            </span>
            <span className="who-name">Any other business</span>
            <span className="who-ask">
              <span>The free scan works for any business with a website&nbsp;→</span>
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
