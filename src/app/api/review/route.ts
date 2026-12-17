import { NextResponse, after } from "next/server";
import { noticeEmail } from "@/lib/emails";
import { leadInbox, sendMail } from "@/lib/mail";
import { parseReview, readReviewToken, testimonialEntry } from "@/lib/review";
import { keep } from "@/lib/store";

/**
 * A customer's review, from /review/<token> (the link in their audit email).
 *
 * Nothing here publishes anything. The review is logged, stored under
 * towntalk:reviews and emailed to the owner, with the entry for
 * lib/testimonials.ts written out when the customer said it may be
 * published. The owner decides; the site only ever shows what was pasted.
 */

const hits = new Map<string, { n: number; t: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  h.n += 1;
  return h.n > 5;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests — try again shortly." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true });

  const t = readReviewToken(body.t);
  if (!t) return NextResponse.json({ error: "This review link isn’t valid any more. Reply to your audit email and we’ll send a new one." }, { status: 403 });
  const r = parseReview(body);
  if (typeof r === "string") return NextResponse.json({ error: r }, { status: 422 });

  const at = new Date();
  const record = { ...r, domain: t.d, email: t.e, free: t.f === 1, at: at.toISOString() };
  console.info(`TOWNTALK_REVIEW ${JSON.stringify(record)}`);

  after(async () => {
    await keep("reviews", record);
    const inbox = leadInbox();
    if (!inbox) return;
    const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
    await sendMail(
      noticeEmail(inbox, {
        subject: `${stars} New review from ${t.d}${r.publish ? " (may be published)" : " (private)"}`,
        title: `${r.rating}/5 from ${r.name}, ${r.business}`,
        rows: [
          ["Website", t.d],
          ["Email", t.e],
          ["Stars", `${stars} (${r.rating} of 5)`],
          ["Review", r.quote],
          ["Publish?", r.publish ? "Yes, they ticked the box" : "No, keep it private"],
          ...(t.f ? ([["Audit", "Free, in return for an honest review"]] as [string, string][]) : []),
        ],
        lines: r.publish
          ? [
              "To put it on the site, paste the entry below into TESTIMONIALS in src/lib/testimonials.ts (or ask Claude to). Publish it as written, good or bad: showing only the good ones counts as misleading.",
            ]
          : ["They asked to keep it private, so it stays off the site. Reply to this email to answer them."],
        ...(r.publish ? { code: testimonialEntry(r, t, at) } : {}),
        replyTo: t.e,
      }),
    );
  });

  return NextResponse.json({ ok: true });
}
