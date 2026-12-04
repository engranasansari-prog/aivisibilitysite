/**
 * The body a webhook expects depends on who is receiving it, and getting it
 * wrong fails silently: Slack rejects a body with no `text`, Discord one with
 * no `content`. Matching on the URL means the owner can paste whichever of
 * the common ones they already use and it simply works.
 */
export function webhookBody(url: string, summary: string, lead: Record<string, unknown>) {
  let host = "";
  try {
    host = new URL(url).host;
  } catch {
    /* fall through to the generic shape */
  }
  if (host === "hooks.slack.com") return { text: summary };
  if (/(^|\.)discord(app)?\.com$/.test(host)) return { content: summary.slice(0, 1900) };
  return { text: summary, content: summary, lead };
}
