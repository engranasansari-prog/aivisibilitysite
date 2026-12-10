import { signPacked, verifyPacked } from "./sign";
import type { AuditReport } from "./audit";
import { SITE_URL } from "@/lib/site";

/**
 * The customer's audit as a web page they can come back to and forward:
 * /audit/<token>, with the PDF at /audit/<token>/pdf.
 *
 * No database, the same way shared scan results work (share.ts): the link
 * carries the audit itself, deflated and signed, so the page can only show an
 * audit this server ran, unaltered. It lasts a year, and the page says when
 * the audit ran.
 *
 * A link has to survive email clients and chat apps, so it is kept under
 * MAX_TOKEN characters. An audit too big for that first loses the part the
 * customer already has as files (the ready-to-paste fixes, attached to the
 * email and in the PDF), then is trimmed to the most useful rows. One that
 * still won't fit gets no link; the email and the PDF carry everything.
 */

export const AUDIT_VIEW_TTL_MS = 365 * 24 * 60 * 60 * 1000;
const PURPOSE = "audit-view";
/** Well inside what browsers, Vercel (14 KB of URL) and email clients accept. */
export const MAX_TOKEN = 9_000;
const MAX_BYTES = 150_000;

/** What was left out of a link's copy, so the page can say where it is. */
export type Trimmed = "kit" | "detail";
export type AuditView = AuditReport & { trimmed?: Trimmed[] };

function pack(r: AuditReport, trimmed: Trimmed[]): string | null {
  const payload: Record<string, unknown> = { ...r, ...(trimmed.length ? { trimmed } : {}) };
  // Always "live" and never "cached" for an audit: restored on the way out.
  delete payload.mode;
  delete payload.cached;
  return signPacked(PURPOSE, payload, AUDIT_VIEW_TTL_MS);
}

/** The smaller copy: fewer quotes, claims and sources, nothing else changed. */
function lighter(r: AuditReport): AuditReport {
  return {
    ...r,
    quotes: r.quotes.slice(0, 3),
    sources: r.sources.slice(0, 6),
    truth: r.truth ? { ...r.truth, results: r.truth.results.map((t) => ({ ...t, claims: t.claims.slice(0, 4) })) } : null,
  };
}

/** The signed token for an audit's page, or null if there's no signing key or it can't be made small enough. */
export function auditViewToken(r: AuditReport): string | null {
  const attempts: [AuditReport, Trimmed[]][] = [
    [r, []],
    [{ ...r, kit: null }, r.kit ? ["kit"] : []],
    [{ ...lighter(r), kit: null }, r.kit ? ["kit", "detail"] : ["detail"]],
  ];
  for (const [report, trimmed] of attempts) {
    const token = pack(report, trimmed);
    if (!token) return null;
    if (token.length <= MAX_TOKEN) return token;
  }
  return null;
}

export function auditViewUrl(r: AuditReport): string | null {
  const t = auditViewToken(r);
  return t ? `${SITE_URL}/audit/${t}` : null;
}

/** The audit a link carries, or null for a link that is altered, expired or not ours. */
export function readAuditView(token: string): AuditView | null {
  const p = verifyPacked<Record<string, unknown>>(PURPOSE, token, { maxToken: MAX_TOKEN + 64, maxBytes: MAX_BYTES });
  if (
    !p ||
    p.kind !== "audit" ||
    typeof p.domain !== "string" ||
    typeof p.generatedAt !== "string" ||
    !Array.isArray(p.results) ||
    !Array.isArray(p.grid) ||
    !Array.isArray(p.questions) ||
    !Array.isArray(p.shareOfVoice) ||
    !Array.isArray(p.sources) ||
    !Array.isArray(p.quotes)
  ) {
    return null;
  }
  const report = { ...p } as Record<string, unknown>;
  delete report.exp;
  return { ...(report as unknown as AuditView), mode: "live", cached: false };
}
