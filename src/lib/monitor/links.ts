import { randomBytes } from "node:crypto";
import { signToken, verifyToken } from "@/lib/scan/sign";
import { SITE_URL } from "@/lib/site";
import { DAY } from "./plans";

/**
 * The signed links Monitor sends. Like the audit's run link, only this
 * server can mint one, so they need no login.
 *
 *  - owner links (`monitor-admin`): start a plan once its first payment is in,
 *    count a renewal payment, or cancel. Each carries a one-off mark, so a
 *    double click (or a mail scanner) never counts a payment twice, and they
 *    open a confirmation page first: only a POST acts.
 *  - the customer's plan page (`monitor-view`): /monitor/<token>, with the
 *    history and a cancel button. Re-sent with every report, valid a year.
 */

export type AdminAction = "start" | "paid" | "cancel";
export type AdminToken = { i: string; a: AdminAction; m: string };
export type ViewToken = { i: string };

const ADMIN_TTL = 30 * DAY;
const VIEW_TTL = 400 * DAY;

export function adminUrl(id: string, a: AdminAction): string | null {
  const t = signToken("monitor-admin", { i: id, a, m: randomBytes(6).toString("base64url") }, ADMIN_TTL);
  return t ? `${SITE_URL}/api/monitor/admin?t=${t}` : null;
}

export const readAdmin = (token: unknown) => verifyToken<AdminToken>("monitor-admin", token);

export function viewToken(id: string): string | null {
  return signToken("monitor-view", { i: id }, VIEW_TTL);
}

export function viewUrl(id: string): string | null {
  const t = viewToken(id);
  return t ? `${SITE_URL}/monitor/${t}` : null;
}

export const readView = (token: unknown) => verifyToken<ViewToken>("monitor-view", token);
