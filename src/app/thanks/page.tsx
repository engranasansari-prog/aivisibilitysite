import type { Metadata } from "next";
import OrderForm from "@/components/OrderForm";
import PaidNote from "@/components/checkout/PaidNote";
import Eyebrow from "@/components/motion/Eyebrow";
import Via from "@/components/via/Via";

export const metadata: Metadata = {
  title: "Thank you",
  description: "Your AI visibility audit is on its way.",
  alternates: { canonical: "/thanks" },
  robots: { index: false, follow: false },
};

const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})+$/i;
const AUTO_DELIVERY = Boolean((process.env.PADDLE_WEBHOOK_SECRET ?? "").trim());

const h1Style: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  fontSize: "clamp(36px,5vw,60px)",
  lineHeight: 1,
  letterSpacing: "-0.04em",
  margin: "22px 0 0",
  color: "var(--fg)",
  textWrap: "balance",
};
const ledeStyle: React.CSSProperties = { fontSize: 18.5, lineHeight: 1.6, color: "var(--muted)", maxWidth: "56ch", margin: "20px 0 0" };

/**
 * After payment, two ways in:
 *
 * - `?paid=1` from the site's own checkout (/checkout). The website and
 *   email were taken before paying and travel with the payment, so this only
 *   confirms and says what happens next.
 * - Anything else: a payment made another way (a payment link sent by
 *   email, a Payoneer request, done-for-you). The form asks where to look
 *   and sends the owner a one-click link that runs the audit.
 *
 * Reads the query on the server so each visitor sees the right page from the
 * first paint, rather than the form flashing up before the confirmation.
 */
export default async function ThanksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const paid = q.paid === "1" && q.offer !== "done-for-you";
  const raw = typeof q.domain === "string" ? q.domain.trim().toLowerCase() : "";
  const domain = raw.length <= 253 && DOMAIN_RE.test(raw) ? raw : null;

  return (
    <>
      <div className="page-with-via" style={{ padding: "170px 28px 30px", maxWidth: 900, margin: "0 auto" }}>
        <Via pose="celebrate" size={132} className="page-via" />
        <Eyebrow>Payment received</Eyebrow>
        {paid ? (
          <>
            <h1 style={h1Style}>
              Thank you. Your audit is <span className="gradient-text-2">on its way</span>.
            </h1>
            <p style={ledeStyle}>
              {AUTO_DELIVERY
                ? `We’re asking the assistants about ${domain ?? "your website"} right now.`
                : `We’ll check ${domain ?? "your website"} with all four assistants and email you every result.`}
            </p>
          </>
        ) : (
          <>
            <h1 style={h1Style}>
              Thank you. Now tell us <span className="gradient-text-2">where to look</span>.
            </h1>
            <p style={ledeStyle}>
              Your website, and any competitors you’d like compared. We’ll put ten real buyer questions to ChatGPT, Google Gemini, Claude and
              Grok and send you every result.
            </p>
          </>
        )}
      </div>
      <div style={{ padding: "10px 28px 110px", maxWidth: 900, margin: "0 auto", position: "relative" }}>
        {paid ? <PaidNote domain={domain} autoDelivery={AUTO_DELIVERY} /> : <OrderForm />}
      </div>
    </>
  );
}
