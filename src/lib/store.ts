/**
 * A permanent copy of what the site would otherwise only log: every lead and
 * every order. Without it a lead lives in a log line that Vercel Hobby keeps
 * for one hour, plus the owner's inbox once email is on.
 *
 * Upstash Redis, spoken to over its REST API (no SDK, nothing to install).
 * Connect it in Vercel → Storage → Create → Upstash for Redis (free tier),
 * which adds KV_REST_API_URL and KV_REST_API_TOKEN to the project; the
 * UPSTASH_REDIS_REST_* names work too. Leads are then readable in Upstash's
 * Data Browser under `towntalk:leads`, `towntalk:orders` (audit and
 * done-for-you orders, paid or awaiting payment) and `towntalk:reviews`
 * (what customers wrote on /review), newest first. Monitor subscriptions
 * are one record each, `towntalk:monitor:<id>`, listed in the set
 * `towntalk:monitor:ids`.
 *
 * Off when those variables are unset. Never throws: a store that is down
 * must not cost a lead, so every caller carries on without it.
 */

const url = () => (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
const token = () => (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();

export const storeOn = () => Boolean(url() && token());

type Arg = string | number;
type Reply = { ok: true; result: unknown } | { ok: false };

async function send(path: string, body: unknown): Promise<unknown | undefined> {
  try {
    const res = await fetch(`${url()}${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token()}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4_000),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`TOWNTALK_STORE_FAILED HTTP ${res.status}`);
      return undefined;
    }
    return await res.json();
  } catch (err) {
    console.error("TOWNTALK_STORE_FAILED unreachable", err instanceof Error ? err.message : err);
    return undefined;
  }
}

/** One Redis command, e.g. ("SET", "k", "v"). */
async function command(...args: Arg[]): Promise<Reply> {
  if (!storeOn()) return { ok: false };
  const data = (await send("", args)) as { result?: unknown; error?: string } | undefined;
  if (!data || data.error) {
    if (data?.error) console.error(`TOWNTALK_STORE_FAILED ${args[0]}: ${data.error}`);
    return { ok: false };
  }
  return { ok: true, result: data.result ?? null };
}

/** How many records each list keeps; the oldest fall off the end. */
const KEEP = 10_000;

/** Adds a record to the front of a list. Returns whether it was stored. */
export async function keep(list: "leads" | "orders" | "reviews", record: Record<string, unknown>): Promise<boolean> {
  if (!storeOn()) return false;
  const key = `towntalk:${list}`;
  const data = (await send("/pipeline", [
    ["LPUSH", key, JSON.stringify(record)],
    ["LTRIM", key, 0, KEEP - 1],
  ])) as { result?: unknown; error?: string }[] | undefined;
  const ok = Array.isArray(data) && data.every((d) => !d.error);
  if (!ok) console.error(`TOWNTALK_STORE_FAILED keep ${list}`);
  return ok;
}

/**
 * One JSON record under `towntalk:<key>` (Monitor subscriptions live here,
 * lib/monitor/plans.ts). `undefined` when the store is off or didn't answer,
 * `null` when there is no such record: callers must tell the two apart, so a
 * store that is down never reads as "no subscription".
 */
export async function readRecord<T>(key: string): Promise<T | null | undefined> {
  const r = await command("GET", `towntalk:${key}`);
  if (!r.ok) return undefined;
  if (typeof r.result !== "string") return null;
  try {
    return JSON.parse(r.result) as T;
  } catch {
    return null;
  }
}

/** Writes one JSON record under `towntalk:<key>`. Returns whether it was stored. */
export async function writeRecord(key: string, value: unknown): Promise<boolean> {
  const r = await command("SET", `towntalk:${key}`, JSON.stringify(value));
  return r.ok && r.result === "OK";
}

/** Adds a member to the set `towntalk:<key>`. */
export async function addMember(key: string, member: string): Promise<boolean> {
  return (await command("SADD", `towntalk:${key}`, member)).ok;
}

/** Every member of the set `towntalk:<key>`, or undefined when the store is off or down. */
export async function members(key: string): Promise<string[] | undefined> {
  const r = await command("SMEMBERS", `towntalk:${key}`);
  if (!r.ok) return undefined;
  return Array.isArray(r.result) ? r.result.filter((m): m is string => typeof m === "string") : [];
}

/**
 * True the first time `key` is claimed within `ttlS` seconds, across every
 * serverless instance. Fails open: with the store off or down it says true,
 * and the caller's own in-memory check is what's left.
 */
export async function claimOnce(key: string, ttlS: number): Promise<boolean> {
  const r = await command("SET", `towntalk:once:${key}`, "1", "NX", "EX", Math.max(1, Math.round(ttlS)));
  return !r.ok || r.result === "OK";
}

let lastCheck: { at: number; ok: boolean } | null = null;

/**
 * For /api/health: can this deployment reach the store right now? Null when
 * it isn't connected. Remembered for a minute, because the health page is
 * public and every check is a command on the free plan's allowance.
 */
export async function storeWorks(): Promise<boolean | null> {
  if (!storeOn()) return null;
  if (lastCheck && Date.now() - lastCheck.at < 60_000) return lastCheck.ok;
  const r = await command("PING");
  const ok = r.ok && r.result === "PONG";
  lastCheck = { at: Date.now(), ok };
  return ok;
}
