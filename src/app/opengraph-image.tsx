import { shareImage } from "@/lib/share-card";
import { PAGE_CARDS, SHARE_SIZE, SHARE_TYPE, shareAlt } from "@/lib/share-cards";

const card = PAGE_CARDS["/"];

export const alt = shareAlt(card);
export const size = SHARE_SIZE;
export const contentType = SHARE_TYPE;

/**
 * The home page's share card: the picture a link to it shows in WhatsApp,
 * LinkedIn or X. Also the picture for any page without a card of its own
 * (thanks, a customer's audit link).
 */
export default function Image() {
  return shareImage(card);
}
