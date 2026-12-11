import type { Article } from "../types";

export const article: Article = {
  slug: "ai-visibility-for-local-businesses",
  title: "AI visibility for local businesses",
  metaTitle: "AI Visibility for Local Businesses",
  description:
    "How assistants answer “near me” questions, why local businesses win or lose them, and the specific signals that decide which shops, clinics and firms get named.",
  lede: "When somebody asks an assistant for a dentist, a plumber or a solicitor nearby, it names two or three. Here is what decides which.",
  eyebrow: "Industry",
  tag: "INDUSTRY",
  published: "2026-12-03",
  readMinutes: 7,
  faqs: [
    {
      q: "Does my Google Business Profile affect AI answers?",
      a: "Yes, substantially. It is one of the most consistently available structured descriptions of a local business, and assistants lean on exactly that kind of source for local questions.",
    },
    {
      q: "Do I need a website if I have good profiles?",
      a: "Yes. Profiles establish the facts; your site is where you answer the specific questions — services, prices, hours, insurance, parking — that decide a recommendation.",
    },
    {
      q: "Do reviews matter for AI visibility?",
      a: "They do, in two ways: volume and recency act as signals, and the text of reviews is itself descriptive content about what you do well.",
    },
  ],
  related: ["why-isnt-my-business-in-chatgpt", "track-your-brand-across-ai-assistants"],
  next: [
    { href: "/for", title: "Find your trade", body: "What customers of dentists, plumbers, lawyers, restaurants, clinics, agents and roofers ask, and what decides who gets named." },
    { href: "/tools/schema-checker", title: "Check your business schema", body: "See whether your homepage says who you are in code, and get the missing block to paste." },
    { href: "/#scan", title: "Run the free scan", body: "See whether an AI assistant names your business for the questions your customers ask, and who it names instead." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**Local AI visibility is decided mostly by structured, corroborated facts rather than by content volume.** Assistants answering “near me” questions rely on business profiles, directory listings, reviews and local structured data. A local business wins by having one exact set of facts repeated everywhere, a complete and active Google Business Profile, service pages that answer real questions, and reviews that keep arriving.",
    },

    { t: "h2", text: "Why local is different" },
    {
      t: "p",
      text: "A national brand can win on content and authority. A local business usually cannot out-publish anyone — and does not need to. Local answers hinge on whether a model can confidently establish that you exist, where you are, what you do, and whether people rate you.",
    },
    {
      t: "p",
      text: "That makes local AI visibility unusually winnable. The work is specific and finite, and most competitors have not done it.",
    },

    { t: "h2", text: "The signals that decide local answers" },
    { t: "h3", text: "1. One exact set of facts, everywhere" },
    {
      t: "p",
      text: "Name, address, phone, hours. Identical across your site, your Google Business Profile, Apple Business Connect, Bing Places, and every directory you appear in — down to whether it says “Street” or “St”. Inconsistency is the single most common reason a model hedges and names somebody else.",
    },
    { t: "h3", text: "2. A complete, active Google Business Profile" },
    {
      t: "ul",
      items: [
        "Every service listed explicitly, using the words customers use.",
        "Accurate hours, including holidays — a wrong closure is worse than a missing one.",
        "Categories chosen precisely, primary category first.",
        "Photos and posts that keep it looking maintained rather than abandoned.",
        "Questions answered, including the awkward ones about price and availability.",
      ],
    },
    { t: "h3", text: "3. Service pages that answer real questions" },
    {
      t: "p",
      text: "One page per service, each opening by naming the service and who it is for. “Emergency boiler repair in Leeds — same-day callouts, typical cost £X–£Y” answers more in one line than most local sites manage in a page.",
    },
    { t: "h3", text: "4. LocalBusiness structured data" },
    {
      t: "p",
      text: "Mark up your organisation, address, geo coordinates, opening hours and services. This converts prose a model has to interpret into facts it can simply read.",
    },
    { t: "h3", text: "5. Reviews that keep arriving" },
    {
      t: "p",
      text: "Steady recent reviews beat a larger pile from three years ago. Reply to them — replies add text, show the business is active, and often contain the service language you want associated with you.",
    },

    { t: "h2", text: "The questions to track" },
    {
      t: "p",
      text: "Local prompt sets look different from national ones. Build yours around situation rather than category alone:",
    },
    {
      t: "ul",
      items: [
        "“best [service] in [town]”",
        "“[service] near me open now / on a Sunday”",
        "“emergency [service] [town]”",
        "“[service] that takes [insurance / payment plan]”",
        "“affordable [service] in [town] with good reviews”",
      ],
    },
    {
      t: "callout",
      title: "Check more than one town",
      text: "If you serve several areas, measure each separately. Being the default in one town tells you nothing about the next, and that gap is usually where the easy growth is.",
    },

    { t: "h2", text: "A realistic order of work" },
    {
      t: "ol",
      items: [
        "Audit your facts across every listing and make them identical.",
        "Complete the Google Business Profile properly, then keep it active.",
        "Write or rewrite one service page per service, answer-first.",
        "Add LocalBusiness and Service structured data.",
        "Get listed in the directories that your scans show being cited.",
        "Build a steady review habit and reply to everything.",
        "Re-measure monthly, per town and per service.",
      ],
    },
    {
      t: "p",
      text: "Start by finding out where you stand — [run a free scan](/#scan) and see which assistants already name you.",
    },
  ],
};
