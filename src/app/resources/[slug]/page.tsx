import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/ArticleBody";
import ArticleShell from "@/components/ArticleShell";
import JsonLd from "@/components/JsonLd";
import Stagger from "@/components/motion/Stagger";
import { ARTICLES, getArticle, relatedArticles } from "@/content";
import { articleLd, breadcrumbLd } from "@/lib/jsonld";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.metaTitle,
    description: article.description,
    alternates: { canonical: `/resources/${article.slug}` },
    openGraph: {
      type: "article",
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

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Resources", path: "/resources" },
            { name: article.title, path: `/resources/${article.slug}` },
          ]),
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
        eyebrow={article.eyebrow}
        title={article.title}
        lede={article.lede}
        meta={`${article.tag} · ${article.readMinutes} min read`}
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
                    fontFamily: "var(--font-mono)",
                    fontSize: 10.5,
                    letterSpacing: "0.14em",
                    color: "var(--accent)",
                  }}
                >
                  {r.tag}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: 18,
                    color: "var(--fg)",
                    lineHeight: 1.25,
                  }}
                >
                  {r.title}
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
