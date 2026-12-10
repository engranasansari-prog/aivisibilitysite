import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Eyebrow from "@/components/motion/Eyebrow";
import Reveal from "@/components/motion/Reveal";
import { CHECKED, RIVALS } from "@/lib/compare";
import { breadcrumbLd } from "@/lib/jsonld";
import { BRAND, BRAND_SHORT } from "@/lib/theme";

const DESCRIPTION = `${BRAND} compared with HubSpot’s AI Search Grader, BrightLocal and Otterly.AI: what each checks, what it costs, and which fits a small or local business.`;

export const metadata: Metadata = {
  title: `${BRAND_SHORT} compared`,
  description: DESCRIPTION,
  alternates: { canonical: "/compare" },
};

export default function CompareIndex() {
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Compare", path: "/compare" },
        ])}
      />
      <section className="tl-hero">
        <Eyebrow>Compare</Eyebrow>
        <Reveal as="h1" className="tl-h1">
          How we compare, honestly.
        </Reveal>
        <Reveal as="p" className="tl-lede">
          You’ll probably try a few tools before you pick one. Here is {BRAND_SHORT} beside the ones you’re most likely
          to find, including when they’re the better choice.
        </Reveal>
        <p className="cp-checked">
          Facts about each tool checked on {CHECKED} from its own pages, and linked on each comparison.
        </p>
      </section>
      <section className="tl-section tl-more" aria-label="Comparisons">
        <div className="tl-grid tl-grid-3">
          {RIVALS.map((r) => (
            <Link key={r.slug} href={`/compare/${r.slug}`} className="tl-tool-card card-hover">
              <span className="tl-tool-name">
                {BRAND_SHORT} vs {r.short}&nbsp;→
              </span>
              <span>{r.blurb}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
