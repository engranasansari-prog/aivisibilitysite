import type { Metadata } from "next";
import Link from "next/link";
import Eyebrow from "@/components/motion/Eyebrow";
import Via from "@/components/via/Via";
import ReviewForm from "@/components/review/ReviewForm";
import { QUOTE_MAX, QUOTE_MIN, readReviewToken } from "@/lib/review";

type Props = { params: Promise<{ token: string }> };

export const metadata: Metadata = {
  title: "Review your audit",
  description: "Tell us how your AI Visibility Audit went.",
  robots: { index: false, follow: false },
};

const h1Style: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  fontSize: "clamp(36px,5vw,56px)",
  lineHeight: 1,
  letterSpacing: "-0.04em",
  margin: "22px 0 0",
  color: "var(--fg)",
};
const ledeStyle: React.CSSProperties = { fontSize: 18, lineHeight: 1.6, color: "var(--muted)", maxWidth: "52ch", margin: "18px 0 0" };

/**
 * Where an audit customer reviews us, from the link in their audit email
 * (lib/review.ts). Without a valid link there is no form: reviews on this
 * site only ever come from people who got an audit.
 */
export default async function ReviewPage({ params }: Props) {
  const { token } = await params;
  const t = readReviewToken(token);
  if (!t) {
    return (
      <div className="rv-page">
        <Via pose="lost" size={96} />
        <h1 style={h1Style}>This review link isn’t valid.</h1>
        <p style={ledeStyle}>
          Reviews come from the link in your audit email, and each link lasts a year. Copy the whole link from that email, or reply to it and we’ll
          send a new one.
        </p>
        <p style={{ marginTop: 24 }}>
          <Link href="/" className="btn btn-primary">
            Go to the home page&nbsp;→
          </Link>
        </p>
      </div>
    );
  }
  return (
    <div className="rv-page">
      <Eyebrow>Your review</Eyebrow>
      <h1 style={h1Style}>How did we do?</h1>
      <p style={ledeStyle}>
        Two minutes, and it helps other owners decide. Good or bad, say it straight: we publish reviews as written, never edited, and only if you tick
        the box.
      </p>
      <ReviewForm token={token} domain={t.d} min={QUOTE_MIN} max={QUOTE_MAX} />
    </div>
  );
}
