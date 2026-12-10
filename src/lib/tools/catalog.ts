/**
 * The free tools: what each is called, what it checks and what it answers.
 * The pages, the /tools index, the sitemap and llms.txt all read from here.
 */

export type ToolId = "crawlers" | "llms" | "schema";

export type ToolInfo = {
  id: ToolId;
  slug: string;
  name: string;
  short: string;
  title: string;
  h1: string;
  lede: string;
  description: string;
  button: string;
  checks: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
};

export const TOOLS: ToolInfo[] = [
  {
    id: "crawlers",
    slug: "ai-crawler-checker",
    name: "AI crawler checker",
    short: "Can ChatGPT, Gemini, Claude and Grok read your website? Checks your robots.txt, your homepage and your firewall.",
    title: "AI crawler checker: can ChatGPT and Gemini read your site?",
    h1: "Can AI assistants read your website?",
    lede: "One line in robots.txt, or one firewall setting, can keep ChatGPT, Claude or Gemini off your site without you knowing. This free check shows which assistants can read your homepage, and what’s stopping the ones that can’t.",
    description:
      "Free AI crawler checker. See whether ChatGPT (OAI-SearchBot), Gemini (Googlebot, Google-Extended), Claude, Grok, Perplexity and Copilot can read your website, and which robots.txt line or firewall rule blocks them.",
    button: "Check my site",
    checks: [
      { title: "Your robots.txt, read like a crawler reads it", body: "For every AI crawler we know of: is it allowed on your homepage, and which exact line decides it. The rules follow the robots.txt standard (RFC 9309), so the answer matches what the crawler does." },
      { title: "Each assistant, in plain words", body: "ChatGPT, Gemini, Claude, Grok, Perplexity and Copilot each read the web through different crawlers. We group them so you see the answer per assistant, not a list of bot names." },
      { title: "Your firewall", body: "Some hosts and CDNs block AI crawlers by name, whatever robots.txt says. We ask for your homepage as three answer crawlers and tell you if your server refuses." },
      { title: "noindex and llms.txt", body: "A noindex tag keeps your homepage out of Google and Bing, and so out of AI Overviews and Copilot. We also check whether you have an llms.txt." },
    ],
    faqs: [
      { q: "Should I block AI crawlers?", a: "If you want assistants to recommend you, don’t block the crawlers that feed their answers: OAI-SearchBot for ChatGPT, Googlebot for Google’s AI answers, Claude-SearchBot and Claude-User for Claude, PerplexityBot for Perplexity, Bingbot for Copilot. Blocking training crawlers such as GPTBot or CCBot is a separate choice: it doesn’t take you out of answers." },
      { q: "Does blocking GPTBot remove me from ChatGPT?", a: "No. GPTBot collects pages that may be used to train OpenAI’s models. ChatGPT’s search answers use OAI-SearchBot, and OpenAI says sites that block OAI-SearchBot aren’t shown in them." },
      { q: "What is Google-Extended?", a: "It isn’t a crawler. It is a name you can use in robots.txt to tell Google not to use your pages in Gemini apps or for training. Google says it doesn’t affect Google Search, and AI Overviews and AI Mode are controlled separately." },
      { q: "Why does Grok show the rules for all bots?", a: "xAI hasn’t published a crawler name for Grok, so there is no line you can write for it specifically. Whatever your robots.txt says to all bots (User-agent: *) is what applies." },
      { q: "My site blocks crawlers I never set up. Why?", a: "Hosting providers and CDNs such as Cloudflare offer settings that block AI crawlers, and some turn them on by default. If our firewall check says your server refused a crawler, look in your host’s or CDN’s security or bot settings." },
    ],
  },
  {
    id: "llms",
    slug: "llms-txt-generator",
    name: "llms.txt generator",
    short: "A ready-to-edit llms.txt built from your own homepage and the pages it links to. Nothing invented.",
    title: "Free llms.txt generator, built from your own website",
    h1: "Make your llms.txt in a minute.",
    lede: "An llms.txt is a short, plain file that tells AI assistants what your business is and which pages matter. Enter your website and we’ll write a first one from your own pages, ready to edit and upload.",
    description:
      "Free llms.txt generator. Builds an llms.txt for your website from your homepage and the pages it links to, following the llmstxt.org format. Copy it, fill in the blanks, upload it.",
    button: "Write my llms.txt",
    checks: [
      { title: "Your name and summary", body: "From your homepage’s own title and description, so the file says what your site already says." },
      { title: "Your most useful pages", body: "Services, prices, locations, about and contact, picked from the links on your homepage, each described by that page’s own title and description." },
      { title: "How to reach you", body: "Only the phone number and email your homepage links to. Anything your site doesn’t say is left as a [bracket] for you to fill in." },
      { title: "The standard format", body: "Name, summary, then sections of links, as the llmstxt.org proposal describes, with legal pages and the blog under “Optional”." },
    ],
    faqs: [
      { q: "What is llms.txt?", a: "A plain text file at yoursite.com/llms.txt that gives AI systems a short, clean summary of your site and links to the pages that matter. It was proposed at llmstxt.org in 2024." },
      { q: "Do ChatGPT, Gemini and Claude read llms.txt?", a: "None of them has promised to. It is cheap to add and it does no harm, but it is not a ranking switch: being named in answers depends far more on what other websites say about you. Our article on llms.txt explains where it helps." },
      { q: "Where do I put it?", a: "In the root of your website, so it opens at yoursite.com/llms.txt, next to robots.txt. On WordPress you can upload it with your host’s file manager or an SEO plugin that supports it." },
      { q: "Why are there [brackets] in my file?", a: "We only write what your website says. Where it doesn’t say something an assistant would need, such as your phone number or what a page covers, we leave a bracket for you to fill in rather than guess." },
    ],
  },
  {
    id: "schema",
    slug: "schema-checker",
    name: "Business schema checker",
    short: "Is your business described in structured data the way Google and assistants read it? Checks your JSON-LD and writes the missing block.",
    title: "Business schema checker: is your structured data complete?",
    h1: "Does your website say who you are, in code?",
    lede: "Structured data (schema.org JSON-LD) is how a website tells machines its name, address, hours and profiles without them having to guess. This free check reads yours and writes the block you’re missing.",
    description:
      "Free business schema checker. Reads the JSON-LD on your homepage, checks your Organization or LocalBusiness markup (name, logo, address, hours, phone, profiles) and writes a ready-to-paste block.",
    button: "Check my schema",
    checks: [
      { title: "Who the business is", body: "Whether your homepage declares an Organization or LocalBusiness, and of which type, such as Dentist, Plumber or Restaurant." },
      { title: "The facts assistants repeat", body: "Name, website, logo, description, phone, address and opening hours: the details people ask assistants for." },
      { title: "Your profiles", body: "Whether your Google, Yelp and social profiles are tied to the business with sameAs, including the ones your page links to but your markup leaves out." },
      { title: "A block to paste", body: "Your existing values, plus the facts your page shows, in one JSON-LD block. Missing facts are [brackets] for you to fill in." },
    ],
    faqs: [
      { q: "What is schema markup?", a: "Code in your page, usually a JSON-LD script, that states facts about your business in a vocabulary every search engine shares (schema.org). Visitors don’t see it; Google and other machines read it." },
      { q: "Does schema help with ChatGPT and other assistants?", a: "It helps machines read your facts without guessing, and Google uses it directly. No assistant has said it ranks businesses by schema, so treat it as making your facts unambiguous, not as a shortcut." },
      { q: "Which type should a local business use?", a: "LocalBusiness, or a more specific type when one fits: Dentist, Plumber, Electrician, Attorney, Restaurant, HairSalon and many more. A specific type says more than a general one." },
      { q: "Where do I paste the block?", a: "Inside the <head> of your homepage. Most website builders have a field for header code; WordPress SEO plugins add schema too, so check you don’t end up with two conflicting blocks." },
    ],
  },
];

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);
export const toolById = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
