import Link from "next/link";
import { auditBuyPath } from "@/lib/order";
import type { BotResult, CrawlerReport } from "@/lib/tools/run";

const LABEL = { open: "Can read your site", partial: "Partly blocked", blocked: "Blocked" } as const;
const MARK = { open: "✓", partial: "!", blocked: "✕" } as const;

function host(u: string) {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}

function BotTable({ title, bots }: { title: string; bots: BotResult[] }) {
  return (
    <div className="tl-table-wrap">
      <table className="tl-table">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Crawler</th>
            <th scope="col">For</th>
            <th scope="col">Homepage</th>
            <th scope="col">Why</th>
          </tr>
        </thead>
        <tbody>
          {bots.map((b) => (
            <tr key={b.token}>
              <th scope="row">
                <code>{b.token}</code>
                <span className="tl-owner">{b.owner}</span>
              </th>
              <td>{b.serves}</td>
              <td className={b.allowed ? "tl-ok" : "tl-bad"}>{b.allowed ? "Allowed" : "Blocked"}</td>
              <td className="tl-why">
                {b.rule ?? (b.via === "none" ? "No rule applies, so it’s allowed" : "Allowed by default")}
                {b.via === "all-bots" && b.rule ? " (your rules for all bots)" : ""}
                {b.blockedPaths.length > 0 && <span className="tl-sub"> Kept out of {b.blockedPaths.join(", ")}</span>}
                <span className="tl-sub">{b.note}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CrawlerResult({ r }: { r: CrawlerReport }) {
  const site = host(r.url);
  const walled = r.firewall.filter((f) => f.refused);
  return (
    <div className="tl-result">
      <div className="tl-head">
        <div className="tl-big">
          {r.open}
          <span>/{r.assistants.length}</span>
        </div>
        <div>
          <div className="tl-head-title">
            {r.open === r.assistants.length
              ? `Every assistant we check can read ${site}.`
              : r.open === 0
                ? `No assistant we check can read ${site} freely.`
                : `${r.open} of ${r.assistants.length} assistants can read ${site} freely.`}
          </div>
          <div className="tl-head-sub">
            {r.robots.state === "found" && <>robots.txt found{r.robots.sitemaps.length ? `, ${r.robots.sitemaps.length} sitemap${r.robots.sitemaps.length > 1 ? "s" : ""} listed` : ", no sitemap listed"}.</>}
            {r.robots.state === "missing" && <>No robots.txt, which is fine: with none, every crawler is allowed.</>}
            {r.robots.state === "error" && <>Your robots.txt answers with a server error ({r.robots.httpStatus}). Crawlers treat that as “keep out of the whole site”.</>}
            {r.robots.state === "unreachable" && <>We couldn’t load your robots.txt at all.</>}
          </div>
        </div>
      </div>

      <ul className="tl-assistants">
        {r.assistants.map((a) => (
          <li key={a.name} className={`tl-a tl-a-${a.status}`}>
            <span className="tl-a-mark" aria-hidden="true">
              {MARK[a.status]}
            </span>
            <div>
              <div className="tl-a-name">
                {a.name} <span className="tl-a-state">{LABEL[a.status]}</span>
              </div>
              <p>{a.why}</p>
            </div>
          </li>
        ))}
      </ul>

      {r.home.noindex && (
        <p className="tl-callout tl-callout-bad">
          Your homepage says <code>noindex</code>
          {r.home.robotsHeader.includes("noindex") ? " (in an X-Robots-Tag header)" : " (in a robots meta tag)"}. Google and Bing leave it out of
          their results, and with it out of AI Overviews, AI Mode and Copilot. Remove it unless you mean it.
        </p>
      )}
      {walled.length > 0 && (
        <p className="tl-callout tl-callout-warn">
          {r.home.status === null ? "Your server refused us" : "Your server answered us normally, but refused us"} when we asked as{" "}
          {walled.map((w) => w.token).join(", ")} (
          {walled.map((w) => w.status ?? "no answer").join(", ")}). That pattern usually means a firewall or CDN setting that blocks AI crawlers by
          name{r.home.status === null ? ", or blocks every visitor it doesn’t recognise as a browser" : ""}. Some only block crawlers pretending to be them, so check your host’s or CDN’s bot settings before you change anything.{" "}
          <Link href={auditBuyPath(host(r.url))} data-umami-event="tool-blocked-to-audit">
            The audit finds which setting it is and how to let the right crawlers in&nbsp;→
          </Link>
        </p>
      )}

      <p className="tl-line">
        {r.llmsTxt.found ? (
          <>
            ✓ You have an <a href={r.llmsTxt.url} rel="nofollow noopener" target="_blank">llms.txt</a>.
          </>
        ) : (
          <>
            No llms.txt yet.{" "}
            <Link href={`/tools/llms-txt-generator?domain=${encodeURIComponent(site)}`}>Write one from your site in a minute&nbsp;→</Link>
          </>
        )}
      </p>

      <details className="tl-details">
        <summary>Every crawler we checked, and the line that decides it</summary>
        <BotTable title="Crawlers that feed answers" bots={r.answerBots} />
        <BotTable title="Crawlers that only collect training data (blocking them doesn’t take you out of answers)" bots={r.trainingBots} />
        {r.robots.state === "found" && (
          <p className="tl-fine">
            Read from <a href={r.robots.url} rel="nofollow noopener" target="_blank">{r.robots.url}</a>. Checked for your homepage (/).
          </p>
        )}
      </details>

      <div className="tl-next">
        <div>
          <div className="tl-next-title">Readable isn’t the same as recommended.</div>
          <p>The free scan asks Gemini real questions your customers ask and shows whether it names you, and who it names instead.</p>
        </div>
        <Link href={`/?scan=${encodeURIComponent(site)}#scan`} className="btn btn-primary" data-umami-event="tool-to-scan">
          Run the free scan&nbsp;→
        </Link>
      </div>
    </div>
  );
}
