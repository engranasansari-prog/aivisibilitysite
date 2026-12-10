import { auditEmail } from "@/lib/emails";
import { auditPdfName } from "@/lib/pdf/name";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";
import { SITE_URL } from "@/lib/site";

/** The sample audit exactly as the email arrives, for the "See it as the email" link. */
export const dynamic = "force-static";

export function GET() {
  const { html } = auditEmail(SAMPLE_AUDIT, "you@example.com", {
    recheckUrl: `${SITE_URL}/sample-audit#recheck`,
    recheckFrom: "02 Dec 2026",
    viewUrl: `${SITE_URL}/sample-audit`,
    // Only the HTML is shown here; the name is enough for "attached as a PDF".
    pdf: { filename: auditPdfName(SAMPLE_AUDIT, true), content: Buffer.alloc(0) },
  });
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
  });
}
