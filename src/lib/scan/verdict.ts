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
  results: { status: string; rank: number | null; hitRate: number }[];
}): string {
  if (r.checkedCount === 0) return "Nothing could be measured this time.";
  if (r.mentionCount === 0) return "Right now you are not in the conversation at all.";
  if (r.mentionCount < r.checkedCount) {
    return "There is real upside in the assistants that are missing you.";
  }
  const named = r.results.filter((x) => x.status === "cited" || x.status === "mentioned");
  const ranked = named.filter((x) => x.rank != null);
  const alwaysFirst = ranked.length > 0 && ranked.every((x) => x.rank === 1);
  const everyQuestion = named.every((x) => x.hitRate >= 0.999);
  if (alwaysFirst && everyQuestion) {
    return "You are the answer in your category — the job now is holding it.";
  }
  if (alwaysFirst) {
    return "You come first when you are named — but some of your buyers' questions don't name you at all.";
  }
  return "You are being named, but not yet first.";
}
