import { INDUSTRIES, industryBySlug } from "@/lib/industries";
import { shareImage } from "@/lib/share-card";
import { SHARE_SIZE, SHARE_TYPE, tradeCard } from "@/lib/share-cards";
import { BRAND } from "@/lib/theme";

export const alt = `AI visibility for your trade (${BRAND})`;
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

/** Drawn at build for every page the route has. */
export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

/** One trade page's share card: the picture a link to it shows in WhatsApp, LinkedIn or X. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const item = industryBySlug((await params).slug);
  if (!item) return new Response("Not found", { status: 404 });
  return shareImage(tradeCard(item));
}
