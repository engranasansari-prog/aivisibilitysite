import type { Metadata } from "next";
import ResourcesArt from "@/components/art/ResourcesArt";
import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import Stagger from "@/components/motion/Stagger";
import ArticleMotif from "@/components/ArticleMotif";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";
import { ARTICLES, LEGACY_RESOURCES } from "@/content";
import type { Article } from "@/content/types";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Guides and reference material on AI visibility, AEO, GEO and AI SEO — how to get your business cited by ChatGPT, Gemini, Claude and Grok.",
  alternates: { canonical: "/resources" },
};

const RESOURCES: { tag: Article["tag"]; title: string; body: string; href: string }[] = [
  ...LEGACY_RESOURCES.map((r) => ({
    tag: r.tag,
    title: r.title,
    body: r.description,
    href: r.href,
  })),
  ...ARTICLES.map((a) => ({
    tag: a.tag,
    title: a.title,
    body: a.description,
    href: `/resources/${a.slug}`,
  })),
];

export default function ResourcesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources" },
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
      <Stagger
        style={{
          padding: "48px 28px 150px",
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: 16,
        }}
      >
        {RESOURCES.map((r) => (
          <Link
            key={r.href}
            href={r.href}
            className="card card-hover"
            style={{ display: "flex", flexDirection: "column", color: "var(--fg)" }}
          >
            <div className="motif-wrap">
              <ArticleMotif tag={r.tag} />
            </div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "var(--accent-ink)",
                marginBottom: 12,
              }}
            >
              {r.tag}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: "-0.015em",
                margin: "0 0 10px",
                color: "var(--fg)",
              }}
            >
              {r.title}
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
              Read →
            </span>
          </Link>
        ))}
      </Stagger>
    </>
  );
}
