import { TOOLS, toolBySlug } from "@/lib/tools/catalog";
import { shareImage } from "@/lib/share-card";
import { SHARE_SIZE, SHARE_TYPE, toolCard } from "@/lib/share-cards";
import { BRAND } from "@/lib/theme";

export const alt = `A free AI visibility tool (${BRAND})`;
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

/** Drawn at build for every page the route has. */
export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

/** One free tool's share card: the picture a link to it shows in WhatsApp, LinkedIn or X. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const item = toolBySlug((await params).slug);
  if (!item) return new Response("Not found", { status: 404 });
  return shareImage(toolCard(item));
}
