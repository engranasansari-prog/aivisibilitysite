import type { ReactNode } from "react";
import { toneCounts, type AuditReport } from "@/lib/scan/audit";
import { fixesFor } from "@/lib/scan/fixes";
import { resultLabel, toneLabel, verdictFor } from "@/lib/scan/verdict";
import CopyButton from "./CopyButton";

/**
 * An AI Visibility Audit, rendered for the web. The email (lib/emails.ts
 * auditEmail) carries the same sections from the same data; this is the
 * version /sample-audit shows, with a note beside each section on why it is
 * there when `notes` is on.
 */

const SHORT: Record<string, string> = { "Google Gemini": "Gemini" };
const pct = (n: number) => `${Math.round(n * 100)}%`;

export const AUDIT_SECTIONS = [
  { id: "assistants", label: "Each assistant" },
  { id: "questions", label: "40 answers" },
  { id: "voice", label: "Share of voice" },
  { id: "sources", label: "Why competitors win" },
  { id: "facts", label: "Fact-check" },
  { id: "plan", label: "Fix plan" },
  { id: "kit", label: "Ready-to-paste fixes" },
  { id: "recheck", label: "30-day re-check" },
] as const;

function Section({ id, n, title, note, children }: { id: string; n: number; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="aud-sec">
      <h2 className="aud-h2">
        <span className="aud-num">{n}</span>
        {title}
      </h2>
      {note && (
        <aside className="aud-note">
          <span className="aud-note-tag">Why it’s in the audit</span>
          {note}
        </aside>
      )}
      <div className="aud-sec-main">{children}</div>
    </section>
  );
}

const Pill = ({ tone, children }: { tone: "good" | "bad" | "plain"; children: ReactNode }) => (
  <span className={`aud-pill aud-pill-${tone}`}>{children}</span>
);

export default function AuditView({ report: a, notes = false }: { report: AuditReport; notes?: boolean }) {
  const namedAnswers = a.grid.flat().filter((c) => c?.named).length;
  const counts = a.results.map((_, col) => {
    const cells = a.grid.map((row) => row[col]).filter((c) => c !== null);
    return { named: cells.filter((c) => c?.named).length, asked: cells.length };
  });
  const max = Math.max(1, ...a.shareOfVoice.map((s) => s.answers));
  const read = a.sources.filter((s) => s.mentionsYou != null);
  const withYou = read.filter((s) => s.mentionsYou).length;
  const leader = a.topCompetitors[0];
  const leaderOn = leader ? read.filter((s) => s.mentions?.includes(leader)).length : 0;
  const wrong = a.truth?.results.flatMap((r) => r.claims).filter((c) => c.verdict === "conflicts").length ?? 0;
  const order = { conflicts: 0, not_on_site: 1, matches: 2 } as const;
  const fixes = fixesFor(a, 5);
  const tones = toneCounts(a.grid);
  const toneRead = tones.positive + tones.neutral + tones.negative;
  const anyNegative = tones.negative > 0;
  const ldSnippet = a.kit ? `<script type="application/ld+json">\n${a.kit.jsonLd}\n</script>` : "";

  return (
    <article className="aud-doc">
      <header className="aud-top">
        <div className="aud-eyebrow">AI Visibility Audit</div>
        <div className="aud-domain">{a.domain}</div>
        <div className="aud-brand">
          {a.brand} · {a.category}
        </div>
        <div className="aud-score-row">
          <div className="aud-score">
            {a.score}
            <span>/100</span>
          </div>
          <div>
            <span className="aud-grade">{a.grade}</span>
            <p className="aud-lede">
              <strong>{a.brand}</strong> was named in{" "}
              <strong>
                {namedAnswers} of {a.answersRead}
              </strong>{" "}
              answers, across {a.questions.length} buyer questions and {a.checkedCount} AI assistants. {verdictFor(a)}
            </p>
          </div>
        </div>
      </header>

      <Section
        id="assistants"
        n={1}
        title="How each assistant answered"
        note={notes && <>Four assistants, asked the same ten questions separately — the free scan asks one. They disagree more than you’d think.</>}
      >
        <ul className="aud-assistants">
          {a.results.map((p, col) => {
            const l = resultLabel(p);
            const t = toneLabel(p.tone);
            return (
              <li key={p.id}>
                <div className="aud-as-name">{p.name}</div>
                <Pill tone={l.named ? "good" : "plain"}>{l.text}</Pill>
                <div className="aud-as-detail">
                  {p.status === "unavailable"
                    ? p.note
                    : `Named you in ${counts[col].named} of ${counts[col].asked} questions${p.rank != null ? ` · best position #${p.rank}` : ""}.`}
                </div>
                {t && (
                  <div className="aud-as-tone">
                    <Pill tone={t.kind}>{t.text}</Pill>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {toneRead > 0 && (
          <p className="aud-tone-sum">
            How the {toneRead} {toneRead === 1 ? "answer" : "answers"} that named you talked about you: <strong>{tones.positive} positive</strong>, {tones.neutral} neutral,{" "}
            {tones.negative ? <strong className="aud-bad-text">{tones.negative} negative</strong> : "0 negative"}.
          </p>
        )}
        {a.quotes.length > 0 && (
          <div className="aud-quotes">
            {a.quotes.slice(0, 3).map((q, i) => (
              <figure key={i}>
                <blockquote>“{q.text}”</blockquote>
                <figcaption>
                  {q.assistant} · asked “{q.question}”
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Section>

      <Section
        id="questions"
        n={2}
        title="Question by question"
        note={notes && <>Every answer gets a cell, so you can see exactly which buyer questions you win and which you lose — and to whom.</>}
      >
        <p className="aud-key">
          #1 = named first · ✓ = named · — = not named · n/a = no answer{anyNegative && " · red = named in a negative light"}
        </p>
        <div className="aud-scroll">
          <table className="aud-grid">
            <thead>
              <tr>
                <th scope="col">Question</th>
                {a.results.map((r) => (
                  <th scope="col" key={r.id}>
                    {SHORT[r.name] ?? r.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {a.questions.map((q, i) => (
                <tr key={i}>
                  <th scope="row">{q}</th>
                  {a.grid[i].map((c, j) => (
                    <td key={j}>
                      {!c ? (
                        <span className="aud-na">n/a</span>
                      ) : !c.named ? (
                        <span className="aud-miss">—</span>
                      ) : c.tone === "negative" ? (
                        <span className="aud-hit aud-hit-bad" title="Named in a negative light">
                          {c.rank != null ? `#${c.rank}` : "✓"}
                          <span className="sr-only"> (negative)</span>
                        </span>
                      ) : (
                        <span className="aud-hit">{c.rank != null ? `#${c.rank}` : "✓"}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="voice"
        n={3}
        title="Share of voice"
        note={notes && <>Who the assistants recommend most, counted across all {a.answersRead} answers. Up to five competitors you choose are always tracked.</>}
      >
        <ul className="aud-sov">
          {a.shareOfVoice.map((s) => (
            <li key={s.name} className={s.self ? "is-you" : ""}>
              <span className="aud-sov-name">
                {s.name}
                {s.self && " (you)"}
              </span>
              <span className="aud-sov-bar">
                <span style={{ width: `${Math.max(2, Math.round((s.answers / max) * 100))}%` }} />
              </span>
              <span className="aud-sov-n">
                {s.answers} · {pct(s.share)}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {a.sources.length > 0 && (
        <Section
          id="sources"
          n={4}
          title="Why the assistants pick your competitors"
          note={
            notes && (
              <>
                <strong>Nobody else shows you this.</strong> Asking an assistant yourself tells you what it says, not why. We open the pages it read before answering and check
                whose names are on them.
              </>
            )
          }
        >
          <p className="aud-p">
            The websites the assistants read before answering your buyers.{" "}
            {read.length > 0 && (
              <>
                <strong>
                  {withYou} of {read.length}
                </strong>{" "}
                we opened name you
                {leader && leaderOn > withYou && (
                  <>
                    ; <strong>{leader}</strong> is on {leaderOn}
                  </>
                )}
                .{" "}
              </>
            )}
            Getting onto the pages that don’t name you is the most direct way to change what the assistants say.
          </p>
          <ul className="aud-sources">
            {a.sources.map((s) => (
              <li key={s.domain}>
                <div className="aud-src-site">
                  <strong>{s.domain}</strong>
                  <span>fed {s.count} {s.count === 1 ? "answer" : "answers"}</span>
                </div>
                <div className="aud-src-you">
                  {s.mentionsYou === true ? <Pill tone="good">Names you</Pill> : s.mentionsYou === false ? <Pill tone="bad">Doesn’t name you</Pill> : <Pill tone="plain">Not checked</Pill>}
                </div>
                <div className="aud-src-them">
                  {s.mentions?.length ? <>Names: {s.mentions.join(", ")}</> : s.mentionsYou != null && <span className="aud-faint">No competitors named</span>}
                </div>
              </li>
            ))}
          </ul>
          <p className="aud-small">{a.selfCited ? "Your own website was one of the sources too." : "Your own website wasn’t among the sources for any answer."}</p>
        </Section>
      )}

      {a.truth && a.truth.results.length > 0 && (
        <Section
          id="facts"
          n={5}
          title="What the assistants believe about you"
          note={notes && <>Wrong hours, old prices, the wrong city: what buyers are being told about you, checked line by line against your own website.</>}
        >
          <p className="aud-p">
            We asked each assistant to describe the business, then checked every claim against its website.{" "}
            {wrong > 0 && (
              <strong>
                {wrong} {wrong === 1 ? "claim contradicts" : "claims contradict"} the site.
              </strong>
            )}
          </p>
          <div className="aud-truth">
            {a.truth.results.map((r) => (
              <div key={r.assistant} className="aud-truth-card">
                <div className="aud-truth-name">{r.assistant}</div>
                <p className="aud-truth-sum">{r.summary}</p>
                <ul>
                  {[...r.claims]
                    .sort((x, y) => order[x.verdict] - order[y.verdict])
                    .map((c, i) => (
                      <li key={i}>
                        {c.verdict === "conflicts" ? <Pill tone="bad">Wrong</Pill> : c.verdict === "matches" ? <Pill tone="good">Right</Pill> : <Pill tone="plain">Not on site</Pill>}
                        <span>
                          {c.claim}
                          {c.verdict === "conflicts" && c.siteSays && <em>Your site says: {c.siteSays}</em>}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section id="plan" n={6} title="Your fix plan" note={notes && <>In order: the change that moves the most answers first.</>}>
        <ol className="aud-plan">
          {fixes.map((f, i) => (
            <li key={i}>
              <strong>{f.title}</strong>
              <span>{f.body}</span>
            </li>
          ))}
        </ol>
      </Section>

      {a.kit && (
        <Section
          id="kit"
          n={7}
          title="Your fixes, written and ready to paste"
          note={
            notes && (
              <>
                <strong>Not advice — the actual files.</strong> Written from your own website, with nothing invented: a fact we couldn’t find is left in [brackets] for you.
              </>
            )
          }
        >
          <div className="aud-kit">
            <div className="aud-kit-head">
              <div>
                <strong>llms.txt</strong>
                <span>Upload as {a.domain}/llms.txt: a plain summary written for AI assistants.</span>
              </div>
              <CopyButton text={a.kit.llmsTxt} />
            </div>
            <pre className="aud-code">{a.kit.llmsTxt}</pre>
          </div>
          <div className="aud-kit">
            <div className="aud-kit-head">
              <div>
                <strong>Structured data (JSON-LD)</strong>
                <span>Paste into your homepage’s &lt;head&gt;. It tells machines who you are and answers your buyers’ questions.</span>
              </div>
              <CopyButton text={ldSnippet} />
            </div>
            <pre className="aud-code aud-code-tall">{ldSnippet}</pre>
          </div>
          <div className="aud-kit">
            <div className="aud-kit-head">
              <div>
                <strong>Five answers to publish</strong>
                <span>The questions the assistants most often left you out of, answered from your site.</span>
              </div>
            </div>
            <ul className="aud-faqs">
              {a.kit.faqs.map((f, i) => (
                <li key={i}>
                  <div className="aud-faq-q">{f.question}</div>
                  <div className="aud-faq-a">{f.answer}</div>
                  <CopyButton text={`${f.question}\n${f.answer}`} label="Copy answer" />
                </li>
              ))}
            </ul>
          </div>
          {a.kit.missingFacts.length > 0 && (
            <div className="aud-missing">
              <strong>Missing from the website:</strong>
              <span className="aud-chips">
                {a.kit.missingFacts.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </span>
            </div>
          )}
        </Section>
      )}

      <Section
        id="recheck"
        n={8}
        title="Your 30-day re-check"
        note={notes && <>Proof, not promises: the same audit, re-run after your fixes have had time to land.</>}
      >
        <ol className="aud-timeline">
          <li>
            <strong>Day 0</strong>
            <span>This audit lands in your inbox, with your fixes attached.</span>
          </li>
          <li>
            <strong>Days 1–29</strong>
            <span>You publish the fixes (or we do, on done-for-you).</span>
          </li>
          <li>
            <strong>Day 30</strong>
            <span>One click re-runs the same questions on the same assistants and emails you then vs now: score, answers, sources.</span>
          </li>
        </ol>
      </Section>
    </article>
  );
}
