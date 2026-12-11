import type { Metadata } from "next";
import { searchTitle } from "@/lib/search-title";
import ResourcesArt from "@/components/art/ResourcesArt";
import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import ArticleMotif from "@/components/ArticleMotif";
import KeepHyphens from "@/components/KeepHyphens";
import LearnGrid from "@/components/learn/LearnGrid";
import Via from "@/components/via/Via";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import { LEARN_ITEMS, LEARN_TOPICS, motifVariant, tagLabel, topicKey } from "@/content";

export const metadata: Metadata = {
  title: searchTitle("AI SEO, AEO and GEO Guides for Small Businesses"),
  description:
    "Guides and reference material on AI visibility, AEO, GEO and AI SEO — how to get your business cited by ChatGPT, Gemini, Claude and Grok.",
  alternates: { canonical: "/resources" },
};

/** One button per topic that has something in it, with how many. */
const TOPICS = LEARN_TOPICS.map((t) => ({
  key: topicKey(t.tag),
  label: t.label,
  count: LEARN_ITEMS.filter((r) => r.tag === t.tag).length,
})).filter((t) => t.count > 0);

export default function ResourcesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Learn", path: "/resources" },
        ])}
      />
      <div className="ph">
        <div className="ph-copy">
        <Eyebrow>Resources</Eyebrow>
        <Reveal
          as="h1"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "clamp(42px,6vw,78px)",
            lineHeight: 0.98,
            letterSpacing: "-0.04em",
            margin: "22px 0 0",
            maxWidth: "16ch",
            color: "var(--fg)",
          }}
        >
          Learn how the <span className="gradient-text-2">answer</span> gets made.
        </Reveal>
        <Reveal
          as="p"
          style={{
            fontSize: 19.5,
            lineHeight: 1.6,
            color: "var(--muted)",
            maxWidth: "52ch",
            margin: "22px 0 0",
          }}
        >
          Practical, technical, no-fluff guides to AI visibility — the same thinking we apply for clients, written down. No invented statistics, no hand-waving.
        </Reveal>
        </div>
        <div className="ph-art">
          <ResourcesArt />
        </div>
      </div>
      <LearnGrid
        topics={TOPICS}
        cards={LEARN_ITEMS.map((r) => ({
          key: r.href,
          topic: topicKey(r.tag),
          node: (
            <Link
              href={r.href}
              className="card card-hover"
              style={{ display: "flex", flexDirection: "column", color: "var(--fg)" }}
            >
              <div className="motif-wrap">
                <ArticleMotif tag={r.tag} variant={motifVariant(r.href)} />
              </div>
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: "var(--accent-ink)",
                  marginBottom: 10,
                }}
              >
                {tagLabel(r.tag)}
              </div>
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: 24,
                  letterSpacing: "-0.015em",
                  margin: "0 0 10px",
                  color: "var(--fg)",
                }}
              >
                <KeepHyphens text={r.title} />
              </h2>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: 15.5,
                  lineHeight: 1.55,
                  margin: "0 0 18px",
                  flex: 1,
                }}
              >
                {r.body}
              </p>
              <span style={{ fontWeight: 600, fontSize: 14.5, color: "var(--accent-ink)" }}>
                Read&nbsp;→
              </span>
            </Link>
          ),
        }))}
        promo={
          <>
            <div className="res-promo-via" aria-hidden="true">
              <Via pose="scan" size={116} />
            </div>
            <div className="res-promo-copy">
              <div className="res-promo-kicker">Put it to work</div>
              <h2 className="res-promo-title">See what the assistants say about you.</h2>
              <p>
                The free scan asks the questions your customers ask and shows who gets named. The free tools check the
                basics: crawlers, llms.txt and business schema.
              </p>
            </div>
            <div className="res-promo-actions">
              <Link href="/#scan" className="btn btn-primary" data-umami-event="resources-to-scan">
                Run the free scan&nbsp;→
              </Link>
              <Link href="/tools" className="btn btn-secondary" data-umami-event="resources-to-tools">
                Free tools
              </Link>
            </div>
          </>
        }
      />
    </>
  );
}
