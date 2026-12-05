import { domainOf, type Source } from "./providers";

/** One website, and how many of the answers we read drew on it. */
export type SourceTally = {
  domain: string;
  title: string;
  url: string;
  count: number;
  /** Audit only: whether the page itself names the business (null = couldn't read it). */
  mentionsYou?: boolean | null;
  /** Audit only: which of the competitors the page names. */
  mentions?: string[];
};

const own = (domain: string, ownDomain: string) => domain === ownDomain || domain.endsWith(`.${ownDomain}`);

/**
 * Groups every source behind the answers by website, most-used first, and
 * says whether the business's own site was among them — the first thing an
 * owner wants to know, and something asking an assistant yourself won't tell
 * you.
 */
export function tallySources(sources: Source[], ownDomain: string, limit = 8): { list: SourceTally[]; selfCited: boolean } {
  const byDomain = new Map<string, SourceTally>();
  for (const s of sources) {
    const domain = domainOf(s.domain || s.url);
    if (!domain) continue;
    const t = byDomain.get(domain) ?? { domain, title: s.title || domain, url: s.url, count: 0 };
    t.count += 1;
    byDomain.set(domain, t);
  }
  const all = Array.from(byDomain.values()).sort((a, b) => b.count - a.count || a.domain.localeCompare(b.domain));
  return {
    list: all.filter((t) => !own(t.domain, ownDomain)).slice(0, limit),
    selfCited: all.some((t) => own(t.domain, ownDomain)),
  };
}
