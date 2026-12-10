import type { AuditCell, AuditReport } from "./scan/audit";
import { finishKit, type KitDraft } from "./scan/kit";
import type { AssistantResult, Tone } from "./scan/types";
import type { Page } from "./scan/web";

/**
 * The sample audit on /sample-audit — a made-up coffee roaster, so a buyer can
 * see every part of the $199 audit before paying for one.
 *
 * Everything here is invented: the business, its competitors, the answers.
 * It is typed as a real AuditReport and the fixes are produced by the real
 * kit code (finishKit) from an invented homepage, so the sample cannot drift
 * from what customers actually receive. The phone number is from the 555-01xx
 * range reserved for fiction, and the domain uses the reserved .example TLD.
 */

const DOMAIN = "northwind-coffee.example";
const BRAND = "Northwind Coffee Roasters";
const ORIGIN = `https://${DOMAIN}`;

const QUESTIONS = [
  "Where can I buy freshly roasted coffee beans in Austin?",
  "What's the best local coffee roaster in Austin for espresso beans?",
  "Which Austin coffee roasters offer a coffee subscription?",
  "What's the best specialty coffee shop near downtown Austin to work from?",
  "Where can I get single-origin pour-over coffee in Austin?",
  "Who sells wholesale coffee beans to cafés and offices in Austin?",
  "What are good coffee gifts from a local Austin roaster?",
  "Which Austin coffee roasters are ethically sourced or direct trade?",
  "Where can I take a coffee brewing class in Austin?",
  "Where can I buy good decaf coffee beans from an Austin roaster?",
];

const _ = { named: false, rank: null } as const;
const n = (rank: number, tone: Tone): AuditCell => ({ named: true, rank, tone });
// Columns: ChatGPT, Gemini, Claude, Grok.
const GRID: AuditCell[][] = [
  [n(6, "neutral"), n(2, "positive"), _, _],
  [_, _, _, _],
  [n(4, "negative"), n(3, "positive"), n(5, "neutral"), _],
  [_, _, _, _],
  [_, n(4, "neutral"), _, _],
  [_, _, _, _],
  [_, n(2, "positive"), _, _],
  [_, _, _, _],
  [_, _, _, _],
  [_, _, _, null],
];

const RIVALS = ["Lumen Roastworks", "Kestrel Coffee Bar", "Old Pecan Roasters", "Tandem & Tide Coffee"];

const RESULTS: AssistantResult[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    status: "cited",
    rank: 4,
    hitRate: 0.2,
    evidence: "Northwind Coffee Roasters also offers a monthly subscription, though some reviews mention slow shipping on online orders.",
    tone: "mixed",
    competitors: RIVALS,
    note: null,
  },
  {
    id: "gemini",
    name: "Google Gemini",
    status: "cited",
    rank: 2,
    hitRate: 0.4,
    evidence: "Northwind Coffee Roasters in East Austin roasts in small batches several times a week and sells bags at the counter.",
    tone: "positive",
    competitors: RIVALS,
    note: null,
  },
  {
    id: "claude",
    name: "Claude",
    status: "cited",
    rank: 5,
    hitRate: 0.1,
    evidence: "Northwind Coffee Roasters — a smaller roaster with a rotating single-origin subscription.",
    tone: "neutral",
    competitors: RIVALS.slice(0, 3),
    note: null,
  },
  { id: "grok", name: "Grok", status: "absent", rank: null, hitRate: 0, evidence: null, competitors: RIVALS.slice(0, 2), note: null },
];

/** The invented homepage the fixes are written from. */
const HOMEPAGE: Page = {
  url: `${ORIGIN}/`,
  title: "Northwind Coffee Roasters — small-batch coffee, roasted in East Austin",
  description: "Small-batch coffee roaster and café in East Austin, Texas. Beans in the café, online and by subscription.",
  text: [
    "Northwind Coffee Roasters",
    "Small-batch coffee, roasted in East Austin since 2018.",
    "We roast single-origin coffees and our Eastside espresso blend several times a week, and print the roast date on every bag.",
    "Visit the café on East Cesar Chavez St, Austin, TX 78702. Open 7am–3pm, Tuesday to Sunday. Free Wi-Fi.",
    "Subscriptions from $22 a month — choose your roast, grind and how often.",
    "Wholesale: freshly roasted beans and barista training for cafés, restaurants and offices.",
    "We name the farm or co-op on every bag and buy from importers who publish what farmers are paid.",
    "Questions? Call (512) 555-0142 or email hello@northwind-coffee.example",
  ].join("\n"),
  links: [
    { url: `${ORIGIN}/shop`, text: "Shop coffee" },
    { url: `${ORIGIN}/subscriptions`, text: "Subscriptions" },
    { url: `${ORIGIN}/wholesale`, text: "Wholesale" },
    { url: `${ORIGIN}/visit`, text: "Visit the café" },
    { url: `${ORIGIN}/about`, text: "About" },
    { url: "mailto:hello@northwind-coffee.example", text: "Email us" },
  ],
};

/** What the model would draft from that homepage. */
const DRAFT: KitDraft = {
  type: "CafeOrCoffeeShop",
  description:
    "Small-batch coffee roaster and café in East Austin, Texas, roasting single-origin coffees and an espresso blend several times a week. Beans are sold in the café, online, by subscription and wholesale.",
  address: { streetAddress: "East Cesar Chavez St", addressLocality: "Austin", addressRegion: "TX", postalCode: "78702", addressCountry: "US" },
  telephone: "(512) 555-0142",
  email: "hello@northwind-coffee.example",
  sameAs: [],
  keyPages: [
    { url: `${ORIGIN}/shop`, title: "Shop coffee", note: "Single-origin coffees and the Eastside espresso blend, roast date on every bag" },
    { url: `${ORIGIN}/subscriptions`, title: "Subscriptions", note: "Monthly coffee subscription from $22 a month" },
    { url: `${ORIGIN}/wholesale`, title: "Wholesale", note: "Beans and barista training for cafés, restaurants and offices" },
    { url: `${ORIGIN}/visit`, title: "Visit the café", note: "East Cesar Chavez St, open 7am–3pm Tuesday to Sunday" },
    { url: `${ORIGIN}/about`, title: "About", note: "Roasting in East Austin since 2018" },
  ],
  answers: [
    {
      question: QUESTIONS[1],
      answer:
        "Northwind Coffee Roasters roasts small batches in East Austin several times a week and prints the roast date on every bag, so espresso beans reach you fresh. Our Eastside espresso blend is built for milk drinks, and single-origin espressos rotate through the year. [Add your price per bag.]",
    },
    {
      question: QUESTIONS[3],
      answer:
        "Our café on East Cesar Chavez St is a short trip from downtown, with free Wi-Fi and coffee roasted a few feet away. We're open 7am–3pm, Tuesday to Sunday. [Add seating, power outlets and parking.]",
    },
    {
      question: QUESTIONS[5],
      answer:
        "Northwind supplies cafés, restaurants and offices with freshly roasted beans, and trains wholesale partners' baristas. [Add your minimum order, delivery area and how to request samples.]",
    },
    {
      question: QUESTIONS[7],
      answer:
        "We name the farm or co-op on every bag and buy from importers who publish what farmers are paid. [Name any direct-trade relationships, with the farm and country.]",
    },
    {
      question: QUESTIONS[8],
      answer:
        "[Your website doesn't mention classes. If you run brewing classes, add dates, price and how to book — people ask assistants this, and right now there is nothing to quote.]",
    },
  ],
  missingFacts: ["prices per bag", "wholesale minimums and delivery area", "brewing classes", "decaf options", "parking"],
};

const kit = finishKit(DRAFT, {
  brand: BRAND,
  domain: DOMAIN,
  category: "specialty coffee roaster and café",
  questions: QUESTIONS,
  site: HOMEPAGE,
  weakQuestions: [QUESTIONS[1], QUESTIONS[3], QUESTIONS[5], QUESTIONS[7], QUESTIONS[8], QUESTIONS[9]],
});

const answersRead = GRID.flat().filter((c) => c !== null).length;

export const SAMPLE_AUDIT: AuditReport = {
  kind: "audit",
  domain: DOMAIN,
  brand: BRAND,
  category: "specialty coffee roaster and café",
  questions: QUESTIONS,
  results: RESULTS,
  score: 25,
  grade: "Low",
  mentionCount: 3,
  checkedCount: 4,
  totalAssistants: 4,
  competitorsAhead: 4,
  topCompetitors: RIVALS,
  mode: "live",
  generatedAt: "2026-11-02T15:20:00.000Z",
  cached: false,
  grid: GRID,
  shareOfVoice: [
    { name: "Lumen Roastworks", answers: 24, share: 24 / answersRead, self: false },
    { name: "Kestrel Coffee Bar", answers: 19, share: 19 / answersRead, self: false },
    { name: "Old Pecan Roasters", answers: 15, share: 15 / answersRead, self: false },
    { name: "Tandem & Tide Coffee", answers: 11, share: 11 / answersRead, self: false },
    { name: BRAND, answers: 7, share: 7 / answersRead, self: true },
    { name: "Ridgeline Coffee", answers: 6, share: 6 / answersRead, self: false },
  ],
  answersRead,
  quotes: [
    { assistant: "Google Gemini", question: QUESTIONS[0], text: RESULTS[1].evidence! },
    { assistant: "ChatGPT", question: QUESTIONS[2], text: RESULTS[0].evidence! },
    { assistant: "Claude", question: QUESTIONS[2], text: RESULTS[2].evidence! },
  ],
  watched: [],
  sources: [
    { domain: "yelp.com", title: "Coffee roasters in Austin", url: "https://www.yelp.com/", count: 9, mentionsYou: true, mentions: RIVALS.slice(0, 3) },
    { domain: "reddit.com", title: "Best coffee roasters in Austin?", url: "https://www.reddit.com/", count: 6, mentionsYou: false, mentions: [RIVALS[0], RIVALS[1], RIVALS[3]] },
    { domain: "tripadvisor.com", title: "Coffee in Austin", url: "https://www.tripadvisor.com/", count: 5, mentionsYou: false, mentions: [RIVALS[0], RIVALS[2]] },
    { domain: "foursquare.com", title: "Coffee shops in East Austin", url: "https://foursquare.com/", count: 3, mentionsYou: true, mentions: [RIVALS[1]] },
    { domain: "yellowpages.com", title: "Coffee roasters, Austin TX", url: "https://www.yellowpages.com/", count: 2, mentionsYou: null, mentions: [] },
  ],
  selfCited: false,
  truth: {
    siteRead: true,
    results: [
      {
        assistant: "ChatGPT",
        summary: "Describes Northwind as a coffee roaster and café in East Austin, founded around 2015 and open every day.",
        claims: [
          { claim: "Roasts its own coffee in Austin, Texas.", verdict: "matches", siteSays: null },
          { claim: "Founded in 2015.", verdict: "conflicts", siteSays: "Roasting in East Austin since 2018." },
          { claim: "Open daily, 7am to 7pm.", verdict: "conflicts", siteSays: "Open 7am–3pm, Tuesday to Sunday." },
          { claim: "Runs barista training classes for the public.", verdict: "not_on_site", siteSays: null },
        ],
      },
      {
        assistant: "Google Gemini",
        summary: "Describes Northwind as a small-batch roaster with a café on East Cesar Chavez and a monthly subscription.",
        claims: [
          { claim: "Small-batch roaster with a café on East Cesar Chavez St.", verdict: "matches", siteSays: null },
          { claim: "Sells a monthly coffee subscription.", verdict: "matches", siteSays: null },
          { claim: "Subscriptions start at $15 a month.", verdict: "conflicts", siteSays: "Subscriptions from $22 a month." },
        ],
      },
      {
        assistant: "Claude",
        summary: "Says it has limited information, beyond Northwind being a coffee roaster in Austin.",
        claims: [{ claim: "An Austin-based coffee roaster.", verdict: "matches", siteSays: null }],
      },
      {
        assistant: "Grok",
        summary: "Confuses Northwind Coffee Roasters with a café chain in the Pacific Northwest.",
        claims: [
          { claim: "Has locations in Portland and Seattle.", verdict: "conflicts", siteSays: "One café: East Cesar Chavez St, Austin, TX." },
          { claim: "Known for its nitro cold brew.", verdict: "not_on_site", siteSays: null },
        ],
      },
    ],
  },
  kit,
};
