import { ARTICLES, getArticle, tagLabel } from "@/content";
import { shareImage } from "@/lib/share-card";
import { SHARE_SIZE, SHARE_TYPE } from "@/lib/share-cards";
import { BRAND } from "@/lib/theme";

export const alt = `A guide to AI visibility (${BRAND})`;
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

/** Drawn at build for every article. */
export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

/** One article's share card: its tag, its title, and Via thinking it over. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) return new Response("Not found", { status: 404 });
  return shareImage({ kicker: tagLabel(a.tag), title: a.title, art: { kind: "via", pose: "think" } });
}
