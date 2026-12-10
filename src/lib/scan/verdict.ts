/**
 * A closing line that is true of this particular result.
 *
 * The first version keyed off the score alone, and the score blends two
 * different things — where you rank when you are named, and how often you
 * are named at all. So a brand cited #1 by every assistant, but missing from
 * half of one assistant's questions, scored 83 and was told "you are being
 * named, but not yet first" — directly beneath two badges reading "Cited #1".
 * The verdict now reads the two signals separately and says which one is
 * holding the score back.
 */
export function verdictFor(r: {
  mentionCount: number;
  checkedCount: number;
  results: { status: string; rank: number | null; hitRate: number; tone?: string | null }[];
}): string {
  if (r.checkedCount === 0) return "Nothing could be measured this time.";
  if (r.mentionCount === 0) return "Right now you are not in the conversation at all.";
  // Being named as the one to avoid is worse than not being named: say so
  // before anything about reach or rank.
  if (r.results.some((x) => (x.status === "cited" || x.status === "mentioned") && x.tone === "negative")) {
    return "You are named, but not in a good light: change what the assistants say about you first.";
  }
  if (r.mentionCount < r.checkedCount) {
    return "There is real upside in the assistants that are missing you.";
  }
  const named = r.results.filter((x) => x.status === "cited" || x.status === "mentioned");
  const ranked = named.filter((x) => x.rank != null);
  const alwaysFirst = ranked.length > 0 && ranked.every((x) => x.rank === 1);
  const everyQuestion = named.every((x) => x.hitRate >= 0.999);
  // Named, but never in a list we could rank — so "not yet first" would be a
  // claim the data doesn't support, and so would "you are the answer".
  // With one assistant checked (the free scan), "every assistant" would claim
  // more than was measured.
  const who = r.checkedCount === 1 ? "It" : "Every assistant";
  if (ranked.length === 0) {
    return everyQuestion
      ? `${who} names you — the next step is being the first name, not one of several.`
      : `${who} knows you — but not for every question your buyers ask.`;
  }
  if (alwaysFirst && everyQuestion) {
    return "You are the answer in your category — the job now is holding it.";
  }
  if (alwaysFirst) {
    return "You come first when you are named — but some of your buyers' questions don't name you at all.";
  }
  return "You are being named, but not yet first.";
}

/**
 * The one-line result for an assistant, exactly as the report card shows it —
 * shared so the emailed report can never disagree with the one on screen.
 */
export function resultLabel(p: {
  status: string;
  rank: number | null;
  attempted?: boolean;
  inAudit?: boolean;
}): { text: string; named: boolean } {
  if (p.inAudit) return { text: "In full audit", named: false };
  if (p.status === "unavailable") {
    return { text: p.attempted ? "No response" : "Not checked", named: false };
  }
  if (p.status === "absent") return { text: "Not mentioned", named: false };
  return { text: p.rank != null ? `Cited #${p.rank}` : "Mentioned", named: true };
}

/**
 * How an assistant talks about the business, worded the same everywhere it
 * appears (card, shared page, emails, audit, PDF). Null when there is
 * nothing to say: not named, or the tone couldn't be read.
 */
export function toneLabel(tone: string | null | undefined): { text: string; kind: "good" | "plain" | "bad" } | null {
  switch (tone) {
    case "positive":
      return { text: "Positive tone", kind: "good" };
    case "neutral":
      return { text: "Neutral tone", kind: "plain" };
    case "mixed":
      return { text: "Mixed tone", kind: "bad" };
    case "negative":
      return { text: "Negative tone", kind: "bad" };
    default:
      return null;
  }
}
