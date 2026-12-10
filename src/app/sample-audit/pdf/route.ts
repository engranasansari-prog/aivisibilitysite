import { auditPdfName, renderAuditPdf } from "@/lib/pdf/audit-pdf";
import { SAMPLE_AUDIT } from "@/lib/sample-audit";
import { SITE_URL } from "@/lib/site";

/** The sample audit as the PDF a customer gets, for "Download it as a PDF". Drawn once, at build. */
export const dynamic = "force-static";

export async function GET() {
  const pdf = await renderAuditPdf(SAMPLE_AUDIT, { sample: true, viewUrl: `${SITE_URL}/sample-audit` });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${auditPdfName(SAMPLE_AUDIT, true)}"`,
      "x-robots-tag": "noindex",
    },
  });
}
