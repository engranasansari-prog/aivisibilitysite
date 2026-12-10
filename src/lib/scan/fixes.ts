/** The parts of a report the advice reads — the client card passes its own copy. */
export type FixInput = {
  brand: string;
  domain: string;
  category: string;
  questions: string[];
  topCompetitors: string[];
  results: {
    name: string;
    status: string;
    rank: number | null;
    hitRate: number;
    competitors?: string[];
    tone?: string | null;
    evidence?: string | null;
  }[];
};

/**
 * "What to fix first" — the three actions most likely to move this score.
 *
 * The report gate promised these to everyone who handed over an email, and
 * nothing produced them. They are derived here from what the scan actually
 * found rather than from a generic checklist: who left you out, how often you
 * were named, who was ranked above you. Deterministic on purpose — no extra
 * model call, no extra cost, no extra latency, and the same scan always gets
 * the same advice, so the emailed report matches the one on screen.
 */

export type Fix = { title: string; body: string };

/** The crawler each assistant's retrieval depends on, where it is public. */
const CRAWLER: Record<string, string> = {
  ChatGPT: "GPTBot and OAI-SearchBot",
  "Google Gemini": "Google-Extended",
  Claude: "ClaudeBot",
};

const list = (xs: string[]) =>
  xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export function fixesFor(r: FixInput, limit = 3): Fix[] {
  const brand = r.brand || r.domain;
  const known = Boolean(r.category && r.category !== "its category");
  const category = known ? r.category : "your category";
  // "best your category roundups" reads like a bug, so an unknown category
  // gets a phrase that doesn't need one.
  const bestOf = known ? `“best ${r.category}” roundups` : "best-of roundups in your field";
  const checked = r.results.filter((x) => x.status !== "unavailable");
  const absent = checked.filter((x) => x.status === "absent");
  const named = checked.filter((x) => x.status === "cited" || x.status === "mentioned");
  const behind = named.filter((x) => x.rank != null && x.rank > 1).sort((a, b) => b.rank! - a.rank!);
  const thin = named.filter((x) => x.hitRate < 0.67).sort((a, b) => a.hitRate - b.hitRate);
  // Named, but never somewhere we could rank — present, not yet the pick.
  const unranked = named.filter((x) => x.rank == null);
  const rivals = r.topCompetitors.filter((c) => c.toLowerCase() !== brand.toLowerCase());

  const out: { weight: number; fix: Fix }[] = [];

  if (absent.length) {
    const names = absent.map((x) => x.name);
    const bots = absent.map((x) => CRAWLER[x.name]).filter(Boolean);
    out.push({
      weight: 100 + absent.length,
      fix: {
        title: `Get into ${list(names)}’s answers`,
        body:
          `${list(names)} didn’t name ${brand} for any of the questions we asked. Assistants only ` +
          `recommend what they can find and corroborate: ` +
          (bots.length ? `make sure your site lets ${list(bots)} crawl it, and ` : "") +
          `earn mentions on the independent pages they cite — reviews, directories and ` +
          `${bestOf}.`,
      },
    });
  }

  // Named in a bad light: buyers are being steered away, which no amount of
  // extra reach fixes. Only after "not named at all".
  const critical = named.filter((x) => x.tone === "negative" || x.tone === "mixed");
  if (critical.length) {
    const names = critical.map((x) => x.name);
    const quote = critical.find((x) => x.evidence)?.evidence;
    out.push({
      weight: 98,
      fix: {
        title: `Change how ${list(names)} talk${names.length === 1 ? "s" : ""} about you`,
        body:
          `${list(names)} name${names.length === 1 ? "s" : ""} ${brand}, but not in a good light` +
          (quote ? `: “${cut(quote, 180).replace(/[.!?…\s]+$/u, "")}”.` : ".") +
          ` Assistants repeat what reviews, forums and articles say. Find where that comes from, ` +
          `answer it in public and fix the cause, then ask happy customers for fresh reviews so the ` +
          `current picture outweighs the old one.`,
      },
    });
  }

  if (behind.length) {
    const worst = behind[0];
    // Only name a rival this assistant actually gave. The scan knows who was
    // named, not the exact order above you, so the copy says "names like".
    const rival = (worst.competitors ?? []).find((c) => c.toLowerCase() !== brand.toLowerCase());
    out.push({
      weight: 80,
      fix: {
        title: `Move up from #${worst.rank} in ${worst.name}`,
        body:
          `${worst.name} names you, but at #${worst.rank}` +
          (rival ? `, behind names like ${rival}` : "") +
          `. Find the comparison and “best of” pages where the brands above you appear and get onto ` +
          `them — assistants rank by how consistently a brand is named across independent sources.`,
      },
    });
  }

  if (unranked.length) {
    out.push({
      weight: 75,
      fix: {
        title: "Become the first name, not one of several",
        body:
          `${list(unranked.map((x) => x.name))} mention${unranked.length === 1 ? "s" : ""} ${brand}, but not as ` +
          `a clear first pick. Assistants lead with the brand the most independent sources agree on — ` +
          `collect reviews, get into ${bestOf}, and make your homepage say in one ` +
          `sentence exactly who you are for.`,
      },
    });
  }

  if (thin.length) {
    const t = thin[0];
    const pct = Math.round(t.hitRate * 100);
    const q = r.questions[0];
    out.push({
      weight: 70,
      fix: {
        title: "Show up for more of your buyers’ questions",
        body:
          `${t.name} named you in ${pct}% of the questions we asked. Publish pages that answer ` +
          `buyers’ questions directly in their first two sentences` +
          (q ? ` — questions like “${q}”` : "") +
          ` — so an assistant can lift your answer whole instead of reaching for someone else’s.`,
      },
    });
  }

  if (rivals.length >= 2) {
    out.push({
      weight: 50,
      fix: {
        title: `Appear where ${list(rivals.slice(0, 2))} are cited`,
        body:
          `These are the names assistants reach for in ${category}. The sources that mention them — ` +
          `review sites, directories, comparison articles — are the ones the models already trust, ` +
          `and being on those pages is what moves a ranking.`,
      },
    });
  }

  out.push({
    weight: 30,
    fix: {
      title: "Make your facts machine-readable",
      body:
        `Add Organization and FAQ structured data, and publish an llms.txt, so assistants read your ` +
        `name, category and offer directly rather than inferring them — and say the same thing about ` +
        `yourself everywhere you are listed, because disagreement is what makes a model hedge.`,
    },
  });

  if (!thin.length) {
    const q = r.questions[0];
    out.push({
      weight: 20,
      fix: {
        title: "Publish answers to the questions buyers ask",
        body:
          `Give each common buyer question its own page` +
          (q ? ` — “${q}” is a good first one —` : "") +
          ` and answer it in the first two sentences. Specific, current answers are what assistants ` +
          `quote, and they keep you in the answer as models update.`,
      },
    });
  }

  if (!absent.length && !behind.length && !thin.length && !unranked.length && !critical.length && named.length) {
    out.push({
      weight: 90,
      fix: {
        title: "Hold the position",
        body:
          `You are the answer today, and these models change weekly. Keep your key pages fresh and your ` +
          `business facts identical everywhere they appear, and re-scan monthly to catch any slippage ` +
          `before your customers do.`,
      },
    });
  }

  return out
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
    .map((x) => x.fix);
}
