import { randomBytes } from "node:crypto";
import { addMember, members, readRecord, storeOn, writeRecord } from "@/lib/store";
import type { DomainProfile } from "@/lib/scan/types";

/**
 * Monitor: the $39-a-month plan. Every month the same ten buyer questions go
 * to every assistant again (the audit's engine, lib/scan/audit.ts), and the
 * customer gets the month's report by email: what moved since last month,
 * which competitor overtook them, and what to fix next.
 *
 * Billing is by hand, because there is no card checkout (lib/order.ts): each
 * payment the owner confirms buys one monthly report (a "credit"). The owner
 * is emailed a few days before each report is due, sends the Payoneer
 * request, and presses "Mark as paid" once the money is in. A report only
 * runs on a paid credit, so nothing is given away by mistake; a plan left
 * unpaid for LAPSE_AFTER past its date pauses itself and says so.
 *
 * Each plan is one JSON record in the store (lib/store.ts), so Monitor needs
 * Upstash. The schedule is kept by /api/monitor/cron, which anything can call
 * once an hour (a GitHub Actions schedule ships with the repo; Hostinger's
 * cron jobs or cron-job.org work too). See CLAUDE.md, "Monitor".
 */

export const DAY = 24 * 60 * 60 * 1000;
/** How long before a report the owner is asked to send the payment request. */
export const REMIND_BEFORE = 5 * DAY;
/** An unpaid plan pauses itself this long after its report was due. */
export const LAPSE_AFTER = 10 * DAY;
/** Months of history kept on a plan (the dashboard's chart). */
const KEEP_MONTHS = 24;
/** Report page links kept on a plan: each is up to ~9 KB. */
const KEEP_LINKS = 6;

export type PlanStatus = "pending" | "active" | "lapsed" | "cancelled";

/** One month's numbers, enough to draw the trend and spot an overtake. */
export type MonthEntry = {
  at: string;
  score: number;
  named: number;
  read: number;
  /** Share of voice: every business named, the customer's own row marked. */
  sov: { name: string; answers: number; self?: true }[];
  /** The month's audit page (lib/scan/audit-link.ts), for the last few months. */
  url?: string | null;
  emailed?: boolean;
};

export type Plan = {
  id: string;
  domain: string;
  email: string;
  competitors: string[];
  status: PlanStatus;
  createdAt: string;
  /** Paid reports not yet run. */
  credits: number;
  /** When the next report is due (ISO). Unset until the first payment. */
  nextRunAt?: string;
  /** The questions and the business as the first report saw them. */
  profile?: DomainProfile;
  history: MonthEntry[];
  /** Payment confirmations already counted (a double click counts once). */
  paidMarks: string[];
  /** The due date the owner was last reminded about, so it's once per month. */
  remindedFor?: string;
  lastError?: string;
  cancelledAt?: string;
};

const recordKey = (id: string) => `monitor:${id}`;
const IDS = "monitor:ids";

export const monitorOn = storeOn;

export function newPlan(domain: string, email: string, competitors: string[]): Plan {
  return {
    id: randomBytes(9).toString("base64url"),
    domain,
    email,
    competitors,
    status: "pending",
    createdAt: new Date().toISOString(),
    credits: 0,
    history: [],
    paidMarks: [],
  };
}

/** The plan, `null` if there is none, `undefined` if the store didn't answer. */
export async function getPlan(id: string): Promise<Plan | null | undefined> {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(id)) return null;
  return readRecord<Plan>(recordKey(id));
}

export async function savePlan(plan: Plan): Promise<boolean> {
  const trimmed: Plan = {
    ...plan,
    history: plan.history.slice(-KEEP_MONTHS).map((m, i, all) => (i < all.length - KEEP_LINKS ? { ...m, url: undefined } : m)),
    paidMarks: plan.paidMarks.slice(-24),
  };
  const ok = await writeRecord(recordKey(plan.id), trimmed);
  if (ok) await addMember(IDS, plan.id);
  return ok;
}

/** Every plan, or undefined when the store is off or down. */
export async function allPlans(): Promise<Plan[] | undefined> {
  const ids = await members(IDS);
  if (!ids) return undefined;
  const plans = await Promise.all(ids.map((id) => getPlan(id)));
  return plans.filter((p): p is Plan => Boolean(p));
}

/** The same day next month (the 31st becomes the month's last day). */
export function nextMonth(fromMs: number): number {
  const d = new Date(fromMs);
  const day = d.getUTCDate();
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, d.getUTCHours(), d.getUTCMinutes()));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return target.getTime();
}

/** A report is due: the plan is active, its date has come, and it's paid for. */
export function isDue(p: Plan, now = Date.now()): boolean {
  return p.status === "active" && p.credits > 0 && Boolean(p.nextRunAt) && Date.parse(p.nextRunAt!) <= now;
}

/** The owner should send the payment request for the next report. */
export function needsReminder(p: Plan, now = Date.now()): boolean {
  if (p.status !== "active" || p.credits > 0 || !p.nextRunAt) return false;
  return Date.parse(p.nextRunAt) - now <= REMIND_BEFORE && p.remindedFor !== p.nextRunAt;
}

/** Unpaid long enough after its date that the plan pauses itself. */
export function shouldLapse(p: Plan, now = Date.now()): boolean {
  return p.status === "active" && p.credits === 0 && Boolean(p.nextRunAt) && now - Date.parse(p.nextRunAt!) > LAPSE_AFTER;
}

/**
 * Counts one confirmed payment (`mark` makes a repeated click harmless).
 * A pending or paused plan becomes active, its report due now; a cancelled
 * one stays cancelled. Returns false if this mark was already counted.
 */
export function applyPayment(p: Plan, mark: string, now = Date.now()): boolean {
  if (p.paidMarks.includes(mark) || p.status === "cancelled") return false;
  p.paidMarks.push(mark);
  p.credits += 1;
  // Starting, or restarting a paused plan: the report runs now, not on an
  // old date. An active plan keeps its date (overdue means due now anyway).
  if (p.status !== "active" || !p.nextRunAt) {
    p.nextRunAt = new Date(now).toISOString();
    p.status = "active";
  }
  p.lastError = undefined;
  return true;
}

/** "18 January 2027" */
export const longDate = (iso: string | number) =>
  new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
