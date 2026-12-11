import { shareImage } from "@/lib/share-card";
import { PAGE_CARDS, SHARE_SIZE, SHARE_TYPE, shareAlt } from "@/lib/share-cards";

const card = PAGE_CARDS["/resources/glossary"];

export const alt = shareAlt(card);
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

/** The /resources/glossary page's share card: the picture a link to it shows in WhatsApp, LinkedIn or X. */
export default function Image() {
  return shareImage(card);
}
