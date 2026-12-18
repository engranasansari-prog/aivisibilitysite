import { AUDIT_PRICE } from "@/lib/prices";
import type { Metadata } from "next";
import { searchTitle } from "@/lib/search-title";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import TradeArt from "@/components/art/TradeArt";
import TradeHero from "@/components/industry/TradeHero";
import Eyebrow from "@/components/motion/Eyebrow";
import FaqList from "@/components/pricing/FaqList";
import { AUDIT_GETS } from "@/lib/content";
import SpotIcon from "@/components/art/SpotIcon";
import PlayInView from "@/components/motion/PlayInView";
import HeroPhone from "@/components/home/HeroPhone";
import MissedValue from "@/components/value/MissedValue";
import { TRADE_PHONES } from "@/lib/hero-trades";
import { INDUSTRIES, faqsFor, industryBySlug, type Industry } from "@/lib/industries";
import { faqLd } from "@/lib/jsonld";
import { mailMode } from "@/lib/mail-config";
import { auditBuyPath } from "@/lib/order";
import { freeScanAsks } from "@/lib/scan/engine";
import { configuredProviders, freeScanProviders } from "@/lib/scan/providers";
import { OG_BASE, SITE_URL, abs } from "@/lib/site";
import { TOOLS } from "@/lib/tools/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

/** "Dentists", "Home services": the trade as the last step of the trail. */
const crumbFor = (i: Industry) => i.name.charAt(0).toUpperCase() + i.name.slice(1);
/** "Restaurants and Cafés": every word capitalised but the small ones, as in the other titles. */
const titleCase = (s: string) =>
  s
    .split(" ")
    .map((w) => (["and", "or", "of"].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
/**
 * The search result's title: the words an owner types ("AI SEO for
 * dentists", "recommended by ChatGPT") rather than our own category name.
 * "&" for "and" keeps the longest ("Restaurants & Cafés") inside what Google
 * shows; `searchTitle` drops the brand from any that it would push past.
 */
const titleFor = (i: Industry) => `AI SEO for ${titleCase(i.name).replace(" and ", " & ")}: Get Recommended by ChatGPT`;
/** The service itself, as structured data names it. */
const serviceNameFor = (i: Industry) => `AI SEO for ${i.name}`;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const i = industryBySlug((await params).slug);
  if (!i) return {};
  return {
    title: searchTitle(titleFor(i)),
    description: i.description,
    alternates: { canonical: `/for/${i.slug}` },
    openGraph: { ...OG_BASE, title: titleFor(i), description: i.description, url: `/for/${i.slug}` },
  };
}

function serviceLd(i: Industry) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: serviceNameFor(i),
    serviceType: "AI search optimization (AEO, GEO and local SEO)",
    description: i.description,
    url: abs(`/for/${i.slug}`),
    provider: { "@id": `${SITE_URL}/#organization` },
    audience: { "@type": "BusinessAudience", audienceType: i.name },
    areaServed: { "@type": "Country", name: "United States" },
  };
}

export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const i = industryBySlug((await params).slug);
  if (!i) notFound();
  const faqs = faqsFor(i);
  const others = INDUSTRIES.filter((o) => o.slug !== i.slug);
  const path = `/for/${i.slug}`;

  return (
    <>
      <JsonLd data={[serviceLd(i), faqLd(faqs)]} />

      <TradeHero
        connected={configuredProviders().length}
        emailOn={mailMode() !== "off"}
        freeNames={freeScanProviders().map((p) => p.name)}
        art={<TradeArt name={i.slug} size={104} />}
        crumbs={
          <Breadcrumbs
            trail={[
              { name: "Home", path: "/" },
              { name: "Who it’s for", path: "/for" },
              { name: crumbFor(i), path },
            ]}
          />
        }
        copy={
          <>
            <Eyebrow>AI visibility for {i.name}</Eyebrow>
            <h1 id="trade-title" className="tr-h1">
              {i.h1}
            </h1>
            <p className="tr-lede">{i.lede}</p>
          </>
        }
      />

      {/* The picture of the problem (this trade's question, answered without you) beside what it costs. */}
      <section className="tr-section tr-cost" aria-labelledby="cost-title">
        <div className="tr-head">
          <h2 id="cost-title" className="home-h2">
            When AI names someone else, it costs you
          </h2>
          <p className="tr-sub">
            The customer asks, the answer names three {i.name}, and they call one of them. Here’s what that adds up to.
          </p>
        </div>
        <div className="tr-cost-grid">
          <HeroPhone trades={[TRADE_PHONES[i.slug]]} />
          <MissedValue trade={i.slug} scanHref="#scan" auditHref={auditBuyPath(null)} where={i.slug} />
        </div>
      </section>

      <section className="tr-section" aria-labelledby="asks-title">
        <div className="tr-head">
          <h2 id="asks-title" className="home-h2">
            What your customers ask
          </h2>
          <p className="tr-sub">
            The kind of question people now type into ChatGPT or Gemini instead of a search box. The free scan works
            out questions like these for your business and asks them.
          </p>
        </div>
        <ul className="tr-asks">
          {i.asks.map((a) => (
            <li key={a} className="tr-ask">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5 14 14" />
              </svg>
              <span>“{a}”</span>
            </li>
          ))}
        </ul>
        <div className="tr-src">
          <PlayInView className="tr-src-art">
            <ul className="tr-src-list" aria-hidden="true">
              {i.cites.map((c, n) => (
                <li key={c} style={{ animationDelay: `${150 + n * 110}ms` }}>
                  {c}
                </li>
              ))}
            </ul>
            <svg className="tr-src-wires" viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true">
              {i.cites.map((c, n) => (
                <path key={c} d={`M0 ${20 + n * 40} C 30 ${20 + n * 40}, 30 100, 60 100`} pathLength={1} style={{ animationDelay: `${500 + n * 90}ms` }} />
              ))}
            </svg>
            <div className="tr-src-answer" aria-hidden="true">
              <span className="tr-src-ai">
                <SpotIcon name="sparkle" size={34} disc={false} />
                One AI answer
              </span>
              <span className="tr-src-line" />
              <span className="tr-src-line tr-src-short" />
              <span className="tr-src-you">Your business?</span>
            </div>
          </PlayInView>
          <p className="tr-sources">
            <strong>Where the answers come from.</strong> {i.sources} Every assistant, city and question differs, which
            is why we measure rather than guess.
          </p>
        </div>
      </section>

      <section className="tr-section" aria-labelledby="why-title">
        <div className="tr-head">
          <h2 id="why-title" className="home-h2">
            What decides who gets named
          </h2>
          <p className="tr-sub">
            An assistant can only recommend what it can read and repeat. These are the differences that tend to
            separate {i.one} that gets named from one that doesn’t.
          </p>
        </div>
        <div className="tl-grid tl-grid-3">
          {i.why.map((w) => (
            <div key={w.title} className="tl-check-card tl-icon-card">
              <SpotIcon name={w.icon} size={64} />
              <h3>{w.title}</h3>
              <p>{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="tr-section" aria-labelledby="fix-title">
        <div className="tr-head">
          <h2 id="fix-title" className="home-h2">
            What to fix first
          </h2>
          <p className="tr-sub">Six changes you can make yourself, in roughly the order we’d make them.</p>
        </div>
        <ol className="tr-fixes">
          {i.fixes.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ol>
        <div className="tr-tools">
          <span className="tr-tools-label">Free tools for some of these:</span>
          {TOOLS.map((t) => (
            <Link key={t.id} href={`/tools/${t.slug}`} className="tr-tool">
              {t.name}&nbsp;→
            </Link>
          ))}
        </div>
      </section>

      <section className="tr-band" aria-labelledby="audit-title">
        <div className="tr-band-in">
          <div className="tr-head">
            <h2 id="audit-title" className="home-h2">
              Or see everything at once: the {AUDIT_PRICE} audit
            </h2>
            <p className="tr-sub">
              The free scan asks {freeScanAsks()}. The audit asks all four assistants ten questions your customers
              really ask, then shows you why the {i.name} they name are winning and writes your fixes.
            </p>
          </div>
          <div className="tl-grid tl-grid-3">
            {AUDIT_GETS.map((g) => (
              <div key={g.title} className="tl-check-card tl-icon-card tl-icon-row">
                <SpotIcon name={g.icon} size={52} />
                <h3>{g.title}</h3>
                <p>{g.body}</p>
              </div>
            ))}
          </div>
          <div className="tr-actions">
            <Link href={auditBuyPath(null)} className="btn btn-primary" data-umami-event="trade-buy-audit" data-umami-event-trade={i.slug}>
              Get the audit, {AUDIT_PRICE}
            </Link>
            <Link href="/sample-audit" className="btn btn-secondary" data-umami-event="trade-sample-audit" data-umami-event-trade={i.slug}>
              See a sample audit
            </Link>
            <Link href="/pricing#done-for-you" className="link-quiet">
              Rather we did the fixes? Done-for-you&nbsp;→
            </Link>
          </div>
        </div>
      </section>

      <section className="tr-section" aria-labelledby="faq-title">
        <div className="tr-head">
          <h2 id="faq-title" className="home-h2">
            Questions {i.name} ask us
          </h2>
        </div>
        <FaqList items={faqs} />
      </section>

      <section className="tr-section tr-last" aria-labelledby="others-title">
        <div className="tr-head">
          <h2 id="others-title" className="home-h2">
            Other trades
          </h2>
        </div>
        <div className="who-grid">
          {others.map((o) => (
            <Link key={o.slug} href={`/for/${o.slug}`} className="who-card">
              <TradeArt name={o.slug} size={64} className="who-art" />
              <span className="who-name">{o.name.charAt(0).toUpperCase() + o.name.slice(1)}</span>
              <span className="who-ask">
                <span>
                  <span className="sr-only">Their customers ask: </span>“{o.asks[0]}”
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
