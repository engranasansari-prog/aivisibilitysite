import type { Metadata } from "next";
import { searchTitle } from "@/lib/search-title";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody, { headingId } from "@/components/ArticleBody";
import ArticleMotif from "@/components/ArticleMotif";
import KeepHyphens from "@/components/KeepHyphens";
import ArticleShell from "@/components/ArticleShell";
import JsonLd from "@/components/JsonLd";
import Stagger from "@/components/motion/Stagger";
import TableOfContents from "@/components/TableOfContents";
import { ARTICLES, getArticle, motifVariant, relatedArticles, tagLabel } from "@/content";
import { articleLd } from "@/lib/jsonld";
import { OG_BASE } from "@/lib/site";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: searchTitle(article.metaTitle),
    description: article.description,
    alternates: { canonical: `/resources/${article.slug}` },
    openGraph: {
      ...OG_BASE,
      type: "article",
      url: `/resources/${article.slug}`,
      title: article.metaTitle,
      description: article.description,
      publishedTime: article.published,
      modifiedTime: article.updated ?? article.published,
    },
  };
}

export default async function ResourceArticlePage(props: PageProps<"/resources/[slug]">) {
  const { slug } = await props.params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = relatedArticles(article);

  // The rail is built from the article's own H2s, so it can never drift out
  // of step with the body the way a hand-maintained list would.
  const toc = article.blocks
    .filter((b): b is Extract<typeof b, { t: "h2" }> => b.t === "h2")
    .map((b) => ({ id: headingId(b.text), text: b.text }));
  if (article.faqs.length) {
    toc.push({ id: "frequently-asked-questions", text: "Frequently asked questions" });
  }
  if (article.next?.length) {
    toc.push({ id: "put-it-to-work", text: "Put it to work" });
  }

  return (
    <>
      <JsonLd
        data={[
          articleLd({
            title: article.title,
            description: article.description,
            path: `/resources/${article.slug}`,
            datePublished: article.published,
            dateModified: article.updated ?? article.published,
          }),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: article.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />
      <ArticleShell
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Learn", path: "/resources" },
          { name: article.title, path: `/resources/${article.slug}` },
        ]}
        eyebrow={article.eyebrow}
        title={<KeepHyphens text={article.title} />}
        lede={article.lede}
        meta={`${tagLabel(article.tag)}, ${article.readMinutes} min read`}
        motif={<ArticleMotif tag={article.tag} variant={motifVariant(`/resources/${article.slug}`)} className="article-motif" />}
        aside={
          <>
            <TableOfContents items={toc} />
            <div className="aside-cta">
              <p className="aside-cta-title">See where you stand</p>
              <p className="aside-cta-body">
                Run a free scan and find out which assistants already name you — and which
                name a competitor instead.
              </p>
              <Link
                href="/#scan"
                className="btn btn-primary"
                style={{ padding: "11px 18px", fontSize: 14, width: "100%" }}
              >
                Run free scan
              </Link>
            </div>
          </>
        }
      >
        <ArticleBody blocks={article.blocks} />

        {article.faqs.length > 0 && (
          <section className="article-faq">
            <h2 id="frequently-asked-questions">Frequently asked questions</h2>
            {article.faqs.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </section>
        )}

        {article.next?.length ? (
          <section className="article-next" aria-labelledby="put-it-to-work">
            <h2 id="put-it-to-work">Put it to work</h2>
            <ul>
              {article.next.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="article-next-link">
                    <span className="article-next-title">{n.title}&nbsp;→</span>
                    <span className="article-next-body">{n.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </ArticleShell>

      {related.length > 0 && (
        <div style={{ padding: "0 28px 150px", maxWidth: 900, margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            Keep reading
          </h2>
          <Stagger className="related-grid">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/resources/${r.slug}`}
                className="card card-hover"
                style={{ padding: 26, display: "flex", flexDirection: "column", gap: 8 }}
              >
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: "var(--accent-ink)",
                  }}
                >
                  {tagLabel(r.tag)}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: 18,
                    color: "var(--fg)",
                    lineHeight: 1.25,
                  }}
                >
                  <KeepHyphens text={r.title} />
                </span>
                <span style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.5 }}>
                  {r.description}
                </span>
              </Link>
            ))}
          </Stagger>
        </div>
      )}
    </>
  );
}
