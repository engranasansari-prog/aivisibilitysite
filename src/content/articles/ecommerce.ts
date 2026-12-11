import type { Article } from "../types";

export const article: Article = {
  slug: "ai-visibility-for-ecommerce",
  title: "AI visibility for e-commerce and DTC brands",
  metaTitle: "AI Visibility for E-commerce Brands",
  description:
    "How assistants answer “what should I buy” questions, why most product pages are invisible to them, and how DTC brands earn product recommendations.",
  lede: "Shoppers increasingly ask an assistant what to buy before they open a single store. Product pages written for humans alone rarely survive that question.",
  eyebrow: "Industry",
  tag: "INDUSTRY",
  published: "2026-12-03",
  readMinutes: 7,
  faqs: [
    {
      q: "Do assistants recommend specific products or just categories?",
      a: "Both, depending on the question. Specific product recommendations are common for considered purchases where comparison content exists, which is exactly why being present in that comparison content matters.",
    },
    {
      q: "Does my Shopify or Woo setup affect this?",
      a: "Only insofar as it affects whether your content is in the HTML, how fast pages are, and whether product structured data is emitted correctly. All three are usually configurable.",
    },
    {
      q: "Are marketplace listings enough?",
      a: "They help you exist but they put the marketplace between you and the customer. Brands that are named directly tend to be ones with their own substantial, citable product content.",
    },
  ],
  related: ["how-to-get-cited-by-ai-assistants", "track-your-brand-across-ai-assistants"],
  next: [
    { href: "/tools/schema-checker", title: "Check your business schema", body: "See whether your homepage says who you are in code, and get the missing block to paste." },
    { href: "/tools/llms-txt-generator", title: "Write your llms.txt", body: "A short summary of your business for AI tools, built from your own pages, with nothing invented." },
    { href: "/sample-audit", title: "See a finished audit", body: "Ten buyer questions across four assistants, share of voice, the sources behind the answers and the fixes, written out." },
  ],
  blocks: [
    {
      t: "answer",
      text: "**E-commerce brands get recommended when their products are described in text a model can read, marked up with Product structured data, and corroborated by independent reviews and comparison articles.** The common failure is a beautiful product page whose actual specifications live in images, and a brand that appears nowhere in the “best X for Y” content assistants rely on.",
    },

    { t: "h2", text: "What a shopping question actually looks like" },
    {
      t: "p",
      text: "Shoppers rarely ask for a brand. They describe a situation: a budget, a constraint, a use case. “Running shoes for flat feet under £120”, “a cot mattress that is firm but breathable”, “a coffee grinder quiet enough for a flat”.",
    },
    {
      t: "p",
      text: "Answering that requires the model to know your product’s attributes — not your tagline. If those attributes only exist in a lifestyle photo and a size chart image, you cannot be matched to the question.",
    },

    { t: "h2", text: "The four fixes that matter most" },
    { t: "h3", text: "1. Put the specifications in text" },
    {
      t: "ul",
      items: [
        "Materials, dimensions, weight, compatibility, care — written out, not only shown.",
        "The use case stated plainly: who it suits and who it does not.",
        "Honest constraints. “Not suitable for X” makes you more recommendable, not less, because it lets a model match you confidently.",
      ],
    },
    { t: "h3", text: "2. Emit correct Product structured data" },
    {
      t: "p",
      text: "Product, Offer, AggregateRating and Review markup turn your page into machine-readable facts: price, availability, rating, variants. Most platforms can do this; many stores ship it half-configured and never check.",
    },
    { t: "h3", text: "3. Earn a place in comparison content" },
    {
      t: "p",
      text: "Roundups, “best for” lists and head-to-head reviews are retrieved constantly for shopping questions. If your category has ten such articles and you appear in none, you are structurally absent from the answers regardless of how good the product is.",
    },
    { t: "h3", text: "4. Build reviews with substance" },
    {
      t: "p",
      text: "Volume helps, but descriptive reviews help more — text that mentions the use case, the fit, the problem solved. That language is what gets matched to a shopper’s situation.",
    },

    { t: "h2", text: "Questions worth tracking" },
    {
      t: "ul",
      items: [
        "“best [product] for [specific use case]”",
        "“[product] under [budget]”",
        "“alternatives to [competitor product]”",
        "“is [your brand] any good” — brand-sentiment, not acquisition, but worth knowing",
        "“[product] for [constraint]” — sensitive skin, small spaces, heavy use",
      ],
    },
    {
      t: "callout",
      title: "Track the competitor set too",
      text: "The brands named alongside you in answers are your real competitive set as the model sees it — frequently not the ones you benchmark against internally.",
    },

    { t: "h2", text: "Where to start" },
    {
      t: "ol",
      items: [
        "Pick your five highest-margin products and rewrite their pages specification-first.",
        "Validate your Product structured data actually emits, on a real product URL.",
        "Find the comparison articles that rank and get cited in your category; pursue inclusion.",
        "Build a post-purchase review request that asks about the use case, not just the stars.",
        "Measure per product line, not just per brand.",
      ],
    },
    {
      t: "p",
      text: "[Run a free scan](/#scan) to see which shopping questions already name you.",
    },
  ],
};
