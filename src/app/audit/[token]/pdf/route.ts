import { auditPdfName, renderAuditPdf } from "@/lib/pdf/audit-pdf";
import { readAuditView } from "@/lib/scan/audit-link";
import { SITE_URL } from "@/lib/site";

/**
 * A customer's audit as a PDF, drawn from the same signed link as its page.
 * Nothing is stored: the link carries the audit, and the PDF is made on
 * request (about half a second).
 */

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const a = readAuditView(token);
  if (!a) {
    return new Response("This audit link has expired, or it is incomplete. Reply to your audit email and we'll send it again.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, nofollow" },
    });
  }
  const pdf = await renderAuditPdf(a, { viewUrl: `${SITE_URL}/audit/${token}`, kitElsewhere: a.trimmed?.includes("kit") });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${auditPdfName(a)}"`,
      "cache-control": "private, max-age=3600",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}
