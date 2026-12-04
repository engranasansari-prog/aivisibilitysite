import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { ScanReport } from "./types";

/**
 * Signs the reports /api/scan hands out, so /api/leads can email one back.
 *
 * The scan runs on one serverless instance and the "email me this" request
 * usually lands on another, so the report has to travel with the visitor.
 * Without a signature that would make /api/leads an open mail relay: anyone
 * could post any "report" and have the site's own mailbox deliver it to any
 * address. With one, the only thing that can be emailed is a report this
 * server actually produced, unaltered, within the last few days.
 *
 * The key is derived from REPORT_SIGNING_SECRET when set, otherwise from an
 * assistant API key the deployment already has — so it works with no extra
 * configuration, and rotating that key simply invalidates old signatures.
 */

const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;

function key(): Buffer | null {
  const raw =
    process.env.REPORT_SIGNING_SECRET ||
    process.env.ANTHROPIC_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    process.env.XAI_API_KEY;
  if (!raw) return null;
  return createHash("sha256").update(`seenvia-report-v1\0${raw}`).digest();
}

/** JSON with sorted keys, so the same report always serialises identically. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v as Record<string, unknown>)
      .filter((k) => k !== "sig" && (v as Record<string, unknown>)[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v);
}

export function signReport(report: ScanReport): string | null {
  const k = key();
  return k ? createHmac("sha256", k).update(stable(report)).digest("base64url") : null;
}

/** True only for an unaltered, recent report signed by this deployment. */
export function verifyReport(report: unknown, sig: unknown): report is ScanReport {
  const k = key();
  if (!k || typeof sig !== "string" || !report || typeof report !== "object") return false;
  const r = report as Partial<ScanReport>;
  if (r.mode !== "live" || typeof r.domain !== "string" || !Array.isArray(r.results)) return false;
  const age = Date.now() - Date.parse(String(r.generatedAt));
  if (!Number.isFinite(age) || age < -60_000 || age > MAX_AGE_MS) return false;

  const expected = Buffer.from(createHmac("sha256", k).update(stable(report)).digest("base64url"));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
