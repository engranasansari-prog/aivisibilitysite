import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { cleanKey, domainOf, geminiGenerate } from "./providers";
import { parseJsonObject } from "./reason";
import { pageText, type Page } from "./web";

/**
 * The audit's ready-to-paste fixes: an llms.txt file, schema.org JSON-LD and
 * written answers to the buyer questions the assistants were asked.
 *
 * The rule that makes these safe to paste: nothing is invented. A model reads
 * the business's own homepage and drafts; then code keeps only what can be
 * traced back to that page — a phone number has to appear on it, a URL has to
 * be a link on it, a city has to be named on it. Where an answer needs a fact
 * the site doesn't give, the draft says so in [brackets] for the owner to fill
 * in, and the gap is listed as a fix of its own.
 */

export type FaqAnswer = { question: string; answer: string };

export type FixKit = {
  llmsTxt: string;
  jsonLd: string;
  faqs: FaqAnswer[];
  /** Facts buyers (and assistants) look for that the website doesn't state. */
  missingFacts: string[];
  /** false when the website couldn't be read: the kit is then a template to fill in. */
  fromSite: boolean;
};

const ORG_TYPES = [
  "Organization",
  "Corporation",
  "LocalBusiness",
  "Store",
  "Restaurant",
  "CafeOrCoffeeShop",
  "MedicalBusiness",
  "Dentist",
  "LegalService",
  "HomeAndConstructionBusiness",
  "HealthAndBeautyBusiness",
  "AutomotiveBusiness",
  "LodgingBusiness",
  "FinancialService",
  "RealEstateAgent",
  "EducationalOrganization",
] as const;

const SOCIAL = /(^|\.)(facebook\.com|instagram\.com|x\.com|twitter\.com|linkedin\.com|youtube\.com|tiktok\.com|pinterest\.com|threads\.net|yelp\.com|github\.com|tripadvisor\.[a-z.]+|crunchbase\.com|g2\.com|trustpilot\.com)$/;

/** What the model drafts. Everything here is checked before it is used. */
export type KitDraft = {
  type: string;
  description: string;
  address: { streetAddress?: string | null; addressLocality?: string | null; addressRegion?: string | null; postalCode?: string | null; addressCountry?: string | null } | null;
  telephone: string | null;
  email: string | null;
  sameAs: string[];
  keyPages: { url: string; title: string; note: string }[];
  answers: FaqAnswer[];
  missingFacts: string[];
};

const KitSchema = z.object({
  type: z.enum(ORG_TYPES),
  description: z.string(),
  address: z
    .object({
      streetAddress: z.string().nullable(),
      addressLocality: z.string().nullable(),
      addressRegion: z.string().nullable(),
      postalCode: z.string().nullable(),
      addressCountry: z.string().nullable(),
    })
    .nullable(),
  telephone: z.string().nullable(),
  email: z.string().nullable(),
  sameAs: z.array(z.string()),
  keyPages: z.array(z.object({ url: z.string(), title: z.string(), note: z.string() })),
  answers: z.array(z.object({ question: z.string(), answer: z.string() })),
  missingFacts: z.array(z.string()),
});

const S = (nullable = false) => ({ type: "STRING", ...(nullable ? { nullable: true } : {}) });
const GEMINI_SCHEMA = {
  type: "OBJECT",
  properties: {
    type: { type: "STRING", enum: [...ORG_TYPES] },
    description: S(),
    address: {
      type: "OBJECT",
      nullable: true,
      properties: {
        streetAddress: S(true),
        addressLocality: S(true),
        addressRegion: S(true),
        postalCode: S(true),
        addressCountry: S(true),
      },
    },
    telephone: S(true),
    email: S(true),
    sameAs: { type: "ARRAY", items: S() },
    keyPages: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { url: S(), title: S(), note: S() }, required: ["url", "title", "note"] },
    },
    answers: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { question: S(), answer: S() }, required: ["question", "answer"] },
    },
    missingFacts: { type: "ARRAY", items: S() },
  },
  required: ["type", "description", "sameAs", "keyPages", "answers", "missingFacts"],
};

function kitPrompt(input: { brand: string; domain: string; category: string; questions: string[]; site: Page }): string {
  const links = input.site.links
    .slice(0, 60)
    .map((l) => `- ${l.url}${l.text ? ` (${l.text})` : ""}`)
    .join("\n");
  return (
    `You are preparing machine-readable content for the website of ${input.brand} (${input.domain}), ` +
    `a business in: ${input.category}.\n\n` +
    `THE WEBSITE'S HOMEPAGE (text):\n${pageText(input.site, 9_000)}\n\n` +
    `LINKS ON THE HOMEPAGE:\n${links || "(none found)"}\n\n` +
    `BUYER QUESTIONS PEOPLE ASK AI ASSISTANTS:\n${input.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}\n\n` +
    `Using ONLY facts stated on the homepage above — never outside knowledge, never guesses:\n` +
    `- type: the closest schema.org type from the allowed list.\n` +
    `- description: one or two plain sentences saying what the business does and for whom.\n` +
    `- address, telephone, email: only if written on the page; otherwise null.\n` +
    `- sameAs: social or review profile URLs from the link list (copy them exactly).\n` +
    `- keyPages: up to 8 of the business's own most useful pages from the link list (products, services, ` +
    `pricing, about, contact, locations, FAQ), each with a short title and a one-line note on what it covers. ` +
    `Copy URLs exactly from the list.\n` +
    `- answers: for EVERY buyer question, a 2–4 sentence answer written as the business would publish it on ` +
    `its own FAQ page: say plainly why ${input.brand} fits that need. Use only facts from the page. Where a ` +
    `good answer needs a fact the page doesn't give (a price, hours, an area served, a guarantee), write a ` +
    `placeholder in square brackets like [add your opening hours] instead of inventing it.\n` +
    `- missingFacts: up to 6 short items buyers ask about that the page doesn't state (e.g. "prices", ` +
    `"opening hours", "areas served", "delivery times").`
  );
}

const anthropic = () => new Anthropic({ apiKey: cleanKey(process.env.ANTHROPIC_API_KEY) });

/** Draft the kit from the homepage. Gemini (free) first; Claude Haiku as the paid fallback. */
export async function draftKit(
  input: { brand: string; domain: string; category: string; questions: string[]; site: Page | null },
  opts: { allowPaid?: boolean } = {},
): Promise<KitDraft | null> {
  if (!input.site) return null;
  const site = input.site;
  const prompt = kitPrompt({ ...input, site });
  if (cleanKey(process.env.GOOGLE_AI_API_KEY)) {
    const g = await geminiGenerate({ prompt, maxTokens: 6000, json: GEMINI_SCHEMA, prefer: "speed", timeoutMs: 22_000, budgetMs: 26_000 });
    const parsed = g.ok ? KitSchema.safeParse(parseJsonObject(g.text)) : null;
    if (parsed?.success) return parsed.data;
  }
  if (opts.allowPaid === false || !cleanKey(process.env.ANTHROPIC_API_KEY)) return null;
  try {
    const r = await anthropic().messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 6000,
      messages: [{ role: "user", content: prompt }],
      output_config: { format: zodOutputFormat(KitSchema) },
    });
    return r.parsed_output ?? null;
  } catch {
    return null;
  }
}

const digits = (s: string) => s.replace(/\D/g, "");
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const tidy = (s: unknown) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim() : "");

/**
 * Keeps only what the homepage backs up, then writes the files. The FAQ is
 * the five questions the business most needs an answer for — the ones the
 * assistants left it out of — not the five easiest.
 */
export function finishKit(
  draft: KitDraft | null,
  input: { brand: string; domain: string; category: string; questions: string[]; site: Page | null; weakQuestions: string[] },
): FixKit {
  const site = input.site;
  const home = site?.url ?? `https://${input.domain}/`;
  const origin = new URL(home).origin;
  const haystack = site ? `${site.title}\n${site.description}\n${site.text}`.toLowerCase() : "";
  const onPage = (v: string | null | undefined) => Boolean(v && v.trim().length > 1 && haystack.includes(v.trim().toLowerCase()));
  const linkSet = new Set((site?.links ?? []).map((l) => l.url));
  const own = (u: string) => {
    const d = domainOf(u);
    return d === input.domain || d.endsWith(`.${input.domain}`);
  };

  const type = draft && (ORG_TYPES as readonly string[]).includes(draft.type) ? draft.type : "Organization";
  const description = tidy(draft?.description) || "";

  // A phone number counts if its digits are on the page; an email if it is
  // written there or linked with mailto:.
  const phone = tidy(draft?.telephone);
  const telephone = phone && digits(phone).length >= 7 && digits(haystack).includes(digits(phone)) ? phone : null;
  const mail = tidy(draft?.email).toLowerCase();
  const email =
    mail && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(mail) && (haystack.includes(mail) || site?.links.some((l) => l.url.toLowerCase().split("?")[0] === `mailto:${mail}`)) ? mail : null;

  let address: Record<string, string> | null = null;
  if (draft?.address && onPage(draft.address.addressLocality)) {
    address = { "@type": "PostalAddress" };
    for (const k of ["streetAddress", "addressLocality", "addressRegion", "postalCode", "addressCountry"] as const) {
      const v = tidy(draft.address[k]);
      if (v && (onPage(v) || (k === "addressCountry" && /^[A-Z]{2}$/.test(v)))) address[k] = v;
    }
  }

  const sameAs = Array.from(new Set((draft?.sameAs ?? []).filter((u) => linkSet.has(u) && SOCIAL.test(domainOf(u))))).slice(0, 8);
  const keyPages = (draft?.keyPages ?? [])
    .filter((p, i, all) => linkSet.has(p.url) && own(p.url) && all.findIndex((x) => x.url === p.url) === i)
    .slice(0, 8)
    .map((p) => ({ url: p.url, title: clip(tidy(p.title) || p.url, 60), note: clip(tidy(p.note), 140) }));

  // Five answers, weakest questions first.
  const byQuestion = new Map((draft?.answers ?? []).map((a) => [tidy(a.question).toLowerCase(), tidy(a.answer)]));
  const ordered = [...input.weakQuestions, ...input.questions.filter((q) => !input.weakQuestions.includes(q))];
  const faqs: FaqAnswer[] = ordered.slice(0, 5).map((question) => {
    // Matched by wording, or by position when the model rephrased the question.
    const answer = byQuestion.get(question.toLowerCase()) || tidy(draft?.answers?.[input.questions.indexOf(question)]?.answer);
    return {
      question,
      answer: clip(answer || `[Write 2–4 sentences on why ${input.brand} is a good choice for this — with one specific fact: a price, a place, a result.]`, 700),
    };
  });

  const missingFacts = (draft?.missingFacts ?? []).map(tidy).filter(Boolean).slice(0, 6);

  const org: Record<string, unknown> = {
    "@type": type,
    "@id": `${origin}/#organization`,
    name: input.brand,
    url: `${origin}/`,
    description: description || `[One or two sentences: what ${input.brand} does and for whom.]`,
  };
  if (address) org.address = address;
  if (telephone) org.telephone = telephone;
  if (email) org.email = email;
  if (sameAs.length) org.sameAs = sameAs;
  const jsonLd = JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": [
        org,
        {
          "@type": "FAQPage",
          "@id": `${origin}/#faq`,
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        },
      ],
    },
    null,
    2,
  ).replace(/</g, "\\u003c"); // safe to paste inside a <script> tag whatever the text says

  const facts = [
    address?.addressLocality
      ? `- Location: ${[address.streetAddress, address.addressLocality, [address.addressRegion, address.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ")}`
      : null,
    telephone ? `- Phone: ${telephone}` : null,
    email ? `- Email: ${email}` : null,
  ].filter(Boolean);
  const llmsTxt = [
    `# ${input.brand}`,
    "",
    `> ${description || `[One or two sentences: what ${input.brand} does and for whom.]`}`,
    "",
    ...(facts.length ? [...facts, ""] : []),
    "## Key pages",
    "",
    ...(keyPages.length
      ? keyPages.map((p) => `- [${p.title}](${p.url})${p.note ? `: ${p.note}` : ""}`)
      : [`- [Home](${origin}/): [what a visitor finds here]`, `- [About](${origin}/about): [who you are]`, `- [Contact](${origin}/contact): [how to reach you]`]),
    "",
    "## Common questions",
    "",
    ...faqs.map((f) => `- **${f.question}** ${f.answer}`),
    "",
  ].join("\n");

  return { llmsTxt, jsonLd, faqs, missingFacts, fromSite: Boolean(site && draft) };
}
