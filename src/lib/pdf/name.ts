/**
 * The audit PDF's filename, one a customer would recognise in their
 * downloads folder. Apart from audit-pdf.ts so pages can name the file
 * without loading the PDF renderer.
 */
export function auditPdfName(a: { domain: string; generatedAt: string }, sample = false): string {
  const day = new Date(a.generatedAt).toISOString().slice(0, 10);
  return `${sample ? "sample-" : ""}ai-visibility-audit-${a.domain.replace(/[^a-z0-9.-]/gi, "")}-${day}.pdf`;
}
