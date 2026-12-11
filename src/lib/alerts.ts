import { noticeEmail } from "@/lib/emails";
import { leadInbox, mailKnownBroken, mailMode, sendMail } from "@/lib/mail";
import { claimOnce } from "@/lib/store";

/**
 * Tells the owner when the product stops working for visitors — free scans
 * failing, the day's scan allowance gone — instead of letting them find out
 * from an empty inbox a week later.
 *
 * Each kind of alert is sent at most once per `everyH` hours: per instance
 * from memory, and across instances too when the store (lib/store.ts) is
 * connected. Always logged as TOWNTALK_ALERT, mail or not. Never throws, and
 * never holds its caller up for more than a few seconds: alerts are sent from
 * inside a visitor's scan, and a slow mail server must not cost them it.
 */

const lastSent = new Map<string, number>();
const MAX_WAIT_MS = 4_000;

export async function alertOwner(
  kind: string,
  n: { subject: string; title: string; lines: string[]; rows?: [string, string][] },
  everyH = 6,
): Promise<void> {
  console.warn(`TOWNTALK_ALERT ${kind}: ${n.title}`);
  const owner = leadInbox();
  if (!owner || mailMode() === "off" || mailKnownBroken()) return;
  const now = Date.now();
  if (now - (lastSent.get(kind) ?? 0) < everyH * 3_600_000) return;
  lastSent.set(kind, now);
  const send = (async () => {
    if (!(await claimOnce(`alert:${kind}`, everyH * 3_600))) return;
    await sendMail(noticeEmail(owner, n));
  })().catch((err) => console.error("[alerts] could not send", err));
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([send, new Promise<void>((done) => (timer = setTimeout(done, MAX_WAIT_MS)))]);
  clearTimeout(timer);
}
