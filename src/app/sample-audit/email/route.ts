import { auditEmail } from "@/lib/emails";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";
import { SITE_URL } from "@/lib/site";

/** The sample audit exactly as the email arrives, for the "See it as the email" link. */
export const dynamic = "force-static";

export function GET() {
  const { html } = auditEmail(SAMPLE_AUDIT, "you@example.com", {
    recheckUrl: `${SITE_URL}/sample-audit#recheck`,
    recheckFrom: "02 Dec 2026",
  });
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
  });
}
