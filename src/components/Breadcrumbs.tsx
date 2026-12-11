import Link from "next/link";
import type { Route } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/jsonld";

export type Crumb = { name: string; path: string };

/**
 * The trail at the top of a page one level down (a trade, a tool, a
 * comparison, an article, the sample audit), so a visitor can step back up.
 * Top-level pages don't show one: the menu already lights up where you are.
 *
 * The same trail goes out as structured data, so what Google shows and what
 * the page shows can't drift. Names follow the menu ("Who it’s for",
 * "Learn"), and the last one is this page, not a link.
 */
export default function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbLd(trail)} />
      <nav aria-label="Breadcrumb" className="crumbs">
        <ol>
          {trail.map((c, i) =>
            i === trail.length - 1 ? (
              <li key={c.path}>
                <span aria-current="page">{c.name}</span>
              </li>
            ) : (
              <li key={c.path}>
                <Link href={c.path as Route}>{c.name}</Link>
              </li>
            ),
          )}
        </ol>
      </nav>
    </>
  );
}
