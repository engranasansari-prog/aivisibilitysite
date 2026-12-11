import { RIVALS, rivalBySlug } from "@/lib/compare";
import { shareImage } from "@/lib/share-card";
import { SHARE_SIZE, SHARE_TYPE, rivalCard } from "@/lib/share-cards";
import { BRAND } from "@/lib/theme";

export const alt = `How SeenVia AI compares (${BRAND})`;
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

/** Drawn at build for every page the route has. */
export function generateStaticParams() {
  return RIVALS.map((r) => ({ slug: r.slug }));
}

/** One comparison page's share card: the picture a link to it shows in WhatsApp, LinkedIn or X. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const item = rivalBySlug((await params).slug);
  if (!item) return new Response("Not found", { status: 404 });
  return shareImage(rivalCard(item));
}
