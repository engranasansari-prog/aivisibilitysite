import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import TradeArt from "@/components/art/TradeArt";
import Via from "@/components/via/Via";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import FaqList from "@/components/pricing/FaqList";
import { HUB_FAQS } from "@/lib/content";
import { INDUSTRIES } from "@/lib/industries";
import { breadcrumbLd, faqLd } from "@/lib/jsonld";

const DESCRIPTION =
  "AI visibility by trade: what customers of dentists, plumbers, lawyers, restaurants, clinics, real estate agents and roofers ask ChatGPT and Gemini, and what decides who gets named.";

export const metadata: Metadata = {
  title: "AI SEO by Industry: Dentists, Lawyers and More",
  description: DESCRIPTION,
  alternates: { canonical: "/for" },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function IndustriesPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Who it’s for", path: "/for" },
          ]),
          faqLd(HUB_FAQS.trades),
        ]}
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
      <section className="tr-section tr-index" aria-label="Trades">
        <div className="who-grid tr-index-grid">
          {INDUSTRIES.map((i) => (
            <Link key={i.slug} href={`/for/${i.slug}`} className="who-card">
              <TradeArt name={i.slug} size={64} className="who-art" />
              <span className="who-name">{cap(i.name)}</span>
              <span className="who-ask">
                <span>
                  <span className="sr-only">Their customers ask: </span>“{i.asks[0]}”
                </span>
              </span>
            </Link>
          ))}
          <Link href="/#scan" className="who-card tr-any">
            <Via pose="wave" size={64} className="who-art" />
            <span className="who-name">Any other business</span>
            <span className="who-ask">
              <span>The free scan works for any business with a website&nbsp;→</span>
            </span>
          </Link>
        </div>
      </section>
      <section className="tr-section tr-last" aria-labelledby="faq-title">
        <div className="tr-head">
          <h2 id="faq-title" className="home-h2">
            Questions
          </h2>
        </div>
        <FaqList items={HUB_FAQS.trades} />
      </section>
    </>
  );
}
