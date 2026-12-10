/**
 * robots.txt, read the way the crawlers read it (RFC 9309).
 *
 * - A group is one or more `User-agent` lines followed by its rules.
 * - A crawler obeys the groups naming its product token (case-insensitive);
 *   only when none does, the `*` groups. No group at all: everything allowed.
 * - Between rules, the longest matching path wins; on a tie, Allow wins.
 * - `*` matches anything, a trailing `$` anchors the end, an empty Disallow
 *   allows everything.
 */

export type RobotsRule = { allow: boolean; path: string; line: number };
export type RobotsGroup = { agents: string[]; rules: RobotsRule[] };
export type Robots = { groups: RobotsGroup[]; sitemaps: string[] };

/** The product token of a User-agent value: "GPTBot/1.1" → "gptbot". */
const tokenOf = (v: string) => (v.trim() === "*" ? "*" : (v.trim().toLowerCase().match(/^[a-z0-9_.-]+/)?.[0] ?? ""));

export function parseRobots(txt: string): Robots {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  let current: RobotsGroup | null = null;
  const lines = txt.replace(/^﻿/, "").split(/\r\n|\r|\n/);
  lines.forEach((raw, i) => {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) return;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      // Consecutive User-agent lines share one group; one after a rule starts the next.
      if (!current || current.rules.length) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      const t = tokenOf(value);
      if (t) current.agents.push(t);
    } else if (key === "allow" || key === "disallow") {
      if (current) current.rules.push({ allow: key === "allow", path: value, line: i + 1 });
    } else if (key === "sitemap" && /^https?:\/\//i.test(value)) {
      sitemaps.push(value);
    }
  });
  return { groups, sitemaps };
}

/** Length of the pattern if it matches the path (from the start), else -1. */
export function ruleMatch(pattern: string, path: string): number {
  if (!pattern) return -1;
  const anchored = pattern.endsWith("$");
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const re = new RegExp(
    "^" + body.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + (anchored ? "$" : ""),
  );
  return re.test(path) ? pattern.length : -1;
}

export type Verdict = {
  allowed: boolean;
  /** The rule that decided it; null when nothing matched (allowed by default). */
  rule: RobotsRule | null;
  /** Whether a group names this crawler, only `*` applies, or no group applies. */
  via: "named" | "all-bots" | "none";
  /** Other paths its rules keep it out of (for "blocked from part of your site"). */
  blockedPaths: string[];
};

export function verdictFor(robots: Robots, token: string, path = "/"): Verdict {
  const t = token.toLowerCase();
  let groups = t === "*" ? [] : robots.groups.filter((g) => g.agents.includes(t));
  let via: Verdict["via"] = "named";
  if (!groups.length) {
    groups = robots.groups.filter((g) => g.agents.includes("*"));
    via = groups.length ? "all-bots" : "none";
  }
  const rules = groups.flatMap((g) => g.rules);
  let best: RobotsRule | null = null;
  let bestLen = -1;
  for (const r of rules) {
    const len = ruleMatch(r.path, path);
    if (len < 0) continue;
    if (len > bestLen || (len === bestLen && r.allow && best && !best.allow)) {
      best = r;
      bestLen = len;
    }
  }
  const blockedPaths = rules.filter((r) => !r.allow && r.path && r.path !== "/" && ruleMatch(r.path, path) < 0).map((r) => r.path);
  return { allowed: best ? best.allow : true, rule: best, via, blockedPaths: Array.from(new Set(blockedPaths)).slice(0, 4) };
}

export type BotRole = "search" | "user" | "training" | "control";
export type Bot = {
  token: string;
  owner: string;
  /** Which answers it feeds. */
  serves: string;
  role: BotRole;
  note: string;
};

/**
 * The AI crawlers that decide whether a business can appear in answers, then
 * the ones that only collect training data. Names as their owners document
 * them (checked Dec 2026). xAI publishes no crawler name for Grok, so for
 * Grok only the rules for all bots (`*`) can apply.
 */
export const ANSWER_BOTS: Bot[] = [
  { token: "OAI-SearchBot", owner: "OpenAI", serves: "ChatGPT", role: "search", note: "Shows websites in ChatGPT’s search answers. OpenAI says sites that block it are not shown there." },
  { token: "ChatGPT-User", owner: "OpenAI", serves: "ChatGPT", role: "user", note: "Opens a page when someone’s question to ChatGPT needs it. OpenAI says robots.txt may not apply to it." },
  { token: "Googlebot", owner: "Google", serves: "Gemini", role: "search", note: "Google Search, including AI Overviews and AI Mode. Blocking it removes you from all of them." },
  { token: "Google-Extended", owner: "Google", serves: "Gemini", role: "control", note: "Not a separate crawler: Google’s switch for using your pages in Gemini apps and for training. It doesn’t affect Search." },
  { token: "Claude-SearchBot", owner: "Anthropic", serves: "Claude", role: "search", note: "Indexes pages for Claude’s search results. Blocking it can make you harder to find in Claude." },
  { token: "Claude-User", owner: "Anthropic", serves: "Claude", role: "user", note: "Opens pages when someone asks Claude a question." },
  { token: "PerplexityBot", owner: "Perplexity", serves: "Perplexity", role: "search", note: "Indexes pages for Perplexity’s answers." },
  { token: "Bingbot", owner: "Microsoft", serves: "Copilot", role: "search", note: "Bing’s crawler. Microsoft Copilot answers from Bing." },
];

export const TRAINING_BOTS: Bot[] = [
  { token: "GPTBot", owner: "OpenAI", serves: "OpenAI training", role: "training", note: "Collects pages that may train OpenAI’s models. Blocking it doesn’t take you out of ChatGPT search." },
  { token: "ClaudeBot", owner: "Anthropic", serves: "Anthropic training", role: "training", note: "Collects pages that may train Anthropic’s models." },
  { token: "CCBot", owner: "Common Crawl", serves: "An open web archive", role: "training", note: "A public copy of the web that many AI models are trained on." },
  { token: "Applebot-Extended", owner: "Apple", serves: "Apple Intelligence", role: "control", note: "Apple’s switch for using your pages to train its models." },
  { token: "Meta-ExternalAgent", owner: "Meta", serves: "Meta AI", role: "training", note: "Collects pages for Meta’s AI models." },
  { token: "Amazonbot", owner: "Amazon", serves: "Alexa and Amazon’s AI", role: "training", note: "Amazon’s crawler." },
];
