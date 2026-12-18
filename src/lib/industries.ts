/**
 * One page per trade (/for/[slug]): what its customers ask assistants, where
 * those answers tend to come from, why rivals get named, and what to fix.
 *
 * Written to be true for any business in the trade: no statistics, no
 * promises of placement. "Tend to" and "often" are deliberate — which sites an
 * answer draws on varies by assistant, city and question.
 */

import { AUDIT_PRICE } from "@/lib/prices";
import type { TradeArtName } from "@/components/art/TradeArt";
import type { SpotIconName } from "@/components/art/SpotIcon";

export type Industry = {
  /** Also names the trade's drawing (`TradeArt`). */
  slug: TradeArtName;
  /** Plural, as in "AI visibility for dentists". */
  name: string;
  /** One business of this kind, as in "a dental practice". */
  one: string;
  schemaType: string;
  h1: string;
  lede: string;
  description: string;
  asks: string[];
  sources: string;
  /** The sites named in `sources`, drawn as the inputs to one answer. */
  cites: string[];
  why: { title: string; body: string; icon: SpotIconName }[];
  fixes: string[];
  faq: { q: string; a: string };
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "dentists",
    name: "dentists",
    one: "a dental practice",
    schemaType: "Dentist",
    h1: "When patients ask AI for a dentist, be the one it names.",
    lede: "People ask ChatGPT and Gemini which dentist takes their insurance, who’s open on Saturday and who’s gentle with nervous patients. The answer names two or three practices. Here’s how to be one of them.",
    description:
      "AI visibility for dentists: see if ChatGPT, Gemini, Claude and Grok recommend your practice when patients ask, who gets named instead, and what to fix.",
    asks: [
      "Best dentist near me that takes Delta Dental",
      "Emergency dentist open Saturday in Austin",
      "Who does Invisalign for adults near me?",
      "Gentle dentist for anxious patients",
      "How much is a crown without insurance in Denver?",
      "Pediatric dentist accepting new patients near me",
    ],
    sources: "Answers about dentists tend to lean on Google reviews and health directories such as Healthgrades, Zocdoc and Yelp, as well as the practice’s own website.",
    cites: ["Google reviews", "Healthgrades", "Zocdoc", "Yelp", "Your website"],
    why: [
      { title: "Their insurance and treatments are spelled out", body: "Patients ask about a specific plan or treatment. Practices whose sites list the insurers they take, and give each treatment its own page, match those questions.", icon: "file" },
      { title: "They’re on the directories answers quote", body: "Complete Healthgrades, Zocdoc, Yelp and Google profiles with recent reviews give assistants something to cite.", icon: "listing" },
      { title: "Their details agree everywhere", body: "The same name, address, hours and phone on Google, the directories and the website. When hours conflict, an assistant has a reason to name someone else.", icon: "sync" },
    ],
    fixes: [
      "Give each treatment its own page (crowns, implants, Invisalign, emergency care) saying who it’s for, how pricing works and how soon you can see someone.",
      "List the insurance plans you accept as text on your site, not in an image.",
      "Write your opening hours, including evenings and Saturdays, on the site and in your schema.",
      "Keep your Google Business Profile, Healthgrades and Zocdoc listings complete and identical.",
      "Ask happy patients for reviews that mention the treatment: “my implant”, “same-day crown”.",
      "Add Dentist schema with your address, hours and phone. Our free schema checker writes it for you.",
    ],
    faq: { q: "Do patients really ask AI which dentist to see?", a: "Assistants like ChatGPT and Gemini answer questions such as “best dentist near me” with a short list of named practices. The free scan shows whether yours is on that list for your area, and which practices are named instead." },
  },
  {
    slug: "home-services",
    name: "home services",
    one: "a plumbing, HVAC or electrical company",
    schemaType: "Plumber, HVACBusiness or Electrician",
    h1: "When a pipe bursts and they ask AI who to call, be the name it gives.",
    lede: "Plumbers, HVAC companies and electricians are exactly what people now ask assistants about: who’s open now, who covers my town, who’s fair on price. Here’s what decides which companies get named.",
    description:
      "AI visibility for plumbers, HVAC firms and electricians: see if ChatGPT, Gemini, Claude and Grok recommend you, who they name instead, and what to fix.",
    asks: [
      "Emergency plumber open now near me",
      "Best HVAC company in Phoenix for AC repair",
      "Who installs heat pumps in Columbus?",
      "Licensed electrician for a panel upgrade near me",
      "How much does a water heater replacement cost in Dallas?",
      "Reliable same-day furnace repair",
    ],
    sources: "Answers about trades tend to draw on Google reviews, Yelp, Angi, the BBB and neighbourhood recommendations, as well as the company’s own service pages.",
    cites: ["Google reviews", "Yelp", "Angi", "BBB", "Your service pages"],
    why: [
      { title: "Their service area is clear", body: "Questions name a town. Companies that list every town and neighbourhood they cover match those questions; “serving the greater area” doesn’t.", icon: "pin" },
      { title: "They say when they work", body: "24/7 emergency, same-day, weekends: spelled out in text, so an assistant can answer “open now”.", icon: "stopwatch" },
      { title: "Their reviews name the job", body: "“Fixed our AC in an hour” tells an assistant what you’re good at in a way a star rating can’t.", icon: "named" },
    ],
    fixes: [
      "Give each service its own page (water heaters, drain cleaning, AC repair, panel upgrades) and name the areas you cover on it.",
      "Publish a service-area list in text: every town and neighbourhood you go to.",
      "Say plainly when you work: 24/7 emergencies, same-day visits, weekends.",
      "Show your licence and insurance in text, with licence numbers where your state issues them.",
      "Keep Google, Yelp, Angi and BBB profiles complete and identical.",
      "Add Plumber, HVACBusiness or Electrician schema with areaServed and opening hours.",
    ],
    faq: { q: "Most of my work comes from Google. Why care about AI?", a: "Google’s own AI Overviews and AI Mode now answer many “who should I call” searches before the list of links, and people increasingly ask ChatGPT or Gemini directly. The same things decide both: clear service pages, your area, your reviews." },
  },
  {
    slug: "law-firms",
    name: "law firms",
    one: "a law firm",
    schemaType: "LegalService or Attorney",
    h1: "When someone asks AI for a lawyer, be the firm it recommends.",
    lede: "After an accident, a divorce or a job loss, people ask assistants which lawyer to call, what it costs and whether the consultation is free. Here’s what makes an assistant name your firm.",
    description:
      "AI visibility for law firms: see if ChatGPT, Gemini, Claude and Grok recommend your firm for your practice area, who they name instead, and what to fix.",
    asks: [
      "Best car accident lawyer in Houston",
      "Divorce attorney near me with a free consultation",
      "Immigration lawyer who speaks Spanish in Miami",
      "How much does a DUI lawyer cost in Texas?",
      "Top-rated estate planning attorney near me",
      "Employment lawyer for wrongful termination",
    ],
    sources: "Legal answers often draw on Avvo, Justia, FindLaw, Super Lawyers, Martindale-Hubbell and Google reviews, as well as the firm’s practice-area pages.",
    cites: ["Avvo", "Justia", "FindLaw", "Super Lawyers", "Google reviews"],
    why: [
      { title: "A page for each practice area and city", body: "“Car accident lawyer in Houston” matches a page about car accidents that says Houston, not a list of twelve practice areas.", icon: "file" },
      { title: "Complete directory profiles", body: "Avvo, Justia and Google profiles with practice areas, languages and reviews give assistants facts they can repeat.", icon: "listing" },
      { title: "Plain answers to first questions", body: "Fees, free consultations, how long a case takes: firms that answer these in plain words get quoted.", icon: "question" },
    ],
    fixes: [
      "Give each practice area its own page, and a page for each city you serve, written for clients rather than lawyers.",
      "Say how consultations and fees work (free consultation, contingency, flat fee), where that’s true.",
      "List the languages your team speaks and where you’re admitted to practise.",
      "Complete your Avvo, Justia and Google profiles, with the same name, address and phone everywhere.",
      "Publish short answers to the first questions clients ask, such as whether they need a lawyer after a minor accident.",
      "Add LegalService schema with your address, hours and practice areas.",
    ],
    faq: { q: "Are there rules about what we can say?", a: "Yes: bar rules on advertising apply to your website as much as anywhere. Everything we suggest is factual (practice areas, fees, languages, plain answers), and we never write claims such as “best” or “expert” for you." },
  },
  {
    slug: "restaurants",
    name: "restaurants and cafés",
    one: "a restaurant or café",
    schemaType: "Restaurant or CafeOrCoffeeShop",
    h1: "When they ask AI where to eat, be the place it suggests.",
    lede: "“Best brunch downtown”, “quiet café with Wi-Fi”, “vegan-friendly and open late”: people ask assistants where to go, and get two or three names. Here’s how to be one of them.",
    description:
      "AI visibility for restaurants and cafés: see if ChatGPT, Gemini, Claude and Grok suggest your place, who they pick instead, and what to fix.",
    asks: [
      "Best brunch spot downtown Chicago",
      "Quiet coffee shop with Wi-Fi near me",
      "Vegan-friendly restaurants open late",
      "Kid-friendly pizza place in Austin",
      "Where to get good ramen near me",
      "Restaurant with outdoor seating for a birthday dinner",
    ],
    sources: "Food answers tend to draw on Google reviews, Yelp, Tripadvisor, OpenTable and local food guides and “best of” lists.",
    cites: ["Google reviews", "Yelp", "Tripadvisor", "OpenTable", "Local food guides"],
    why: [
      { title: "Their menu can be read", body: "A menu as text, not a PDF or a photo, lets an assistant match “vegan”, “gluten-free” or “late-night”.", icon: "file" },
      { title: "They’re on the lists", body: "Local food guides and “best of” lists are what answers about where to eat often quote.", icon: "listing" },
      { title: "They say what they’re good for", body: "Brunch, groups, kids, dates, outdoor seating, Wi-Fi: written down, so an assistant can match the question.", icon: "named" },
    ],
    fixes: [
      "Put your menu on a web page as text, with dietary labels such as vegan and gluten-free.",
      "Say what you’re good for: brunch, groups, kids, dates, outdoor seating, Wi-Fi.",
      "Keep your hours, including holidays, the same on Google, Yelp and your website.",
      "Get onto the guides and “best of” lists your city’s food press publishes.",
      "Reply to reviews, and ask regulars to mention dishes by name.",
      "Add Restaurant or CafeOrCoffeeShop schema with your cuisine, hours, price range and a link to the menu.",
    ],
    faq: { q: "We’re busy already. Why bother?", a: "Visitors and people new to the area increasingly ask an assistant rather than scrolling a map. If it names the place across the street for “best brunch”, that’s the table you don’t fill. The free scan shows what it says today." },
  },
  {
    slug: "clinics",
    name: "clinics and med spas",
    one: "a clinic or med spa",
    schemaType: "MedicalClinic, DaySpa or HealthAndBeautyBusiness",
    h1: "When they ask AI where to book, be the clinic it names.",
    lede: "Physio, chiropractic, aesthetics, laser: people ask assistants who’s good, who takes walk-ins and what it costs. Here’s what decides which clinics get named.",
    description:
      "AI visibility for clinics and med spas: see if ChatGPT, Gemini, Claude and Grok recommend you for your treatments, who they name instead, and what to fix.",
    asks: [
      "Physio clinic that takes walk-ins near me",
      "Best med spa for Botox in Scottsdale",
      "Chiropractor open Saturday near me",
      "Who does laser hair removal for dark skin in Atlanta?",
      "Sports massage therapist near me",
      "How much does lip filler cost in Miami?",
    ],
    sources: "Health and beauty answers often draw on Google reviews, Yelp, RealSelf, Healthgrades and booking sites, as well as the clinic’s treatment pages.",
    cites: ["Google reviews", "Yelp", "RealSelf", "Healthgrades", "Your treatment pages"],
    why: [
      { title: "Each treatment has its own page", body: "A page per treatment, saying who it suits and what to expect, matches the way people ask.", icon: "file" },
      { title: "Credentials are visible", body: "Who performs each treatment and their qualifications, in text: the detail careful buyers and assistants look for.", icon: "shield" },
      { title: "Booking is clear", body: "Walk-ins, online booking, hours and starting prices, written down, so an assistant can answer “can I get in this week?”.", icon: "recheck" },
    ],
    fixes: [
      "Give each treatment its own page, with who performs it and their qualifications.",
      "Publish prices or “from” prices, and say how consultations work.",
      "Make booking obvious: an online booking link, your walk-in policy and your hours.",
      "Caption before-and-after photos with the treatment (with your clients’ consent).",
      "Keep Google, Yelp and RealSelf or Healthgrades profiles complete and identical.",
      "Add MedicalClinic, DaySpa or HealthAndBeautyBusiness schema with your address and hours.",
    ],
    faq: { q: "Can AI say something wrong about our treatments?", a: "Yes, and it happens: an assistant may describe a treatment you don’t offer or a price you don’t charge. The " + AUDIT_PRICE + " audit checks what each assistant says about you against your own website and lists every mismatch." },
  },
  {
    slug: "real-estate",
    name: "real estate agents",
    one: "a real estate agent or brokerage",
    schemaType: "RealEstateAgent",
    h1: "When buyers and sellers ask AI for an agent, be the one it names.",
    lede: "“Best agent for first-time buyers in Tampa”, “who sells the most homes in my neighbourhood”: people ask assistants before they ask friends. Here’s what makes an assistant name you.",
    description:
      "AI visibility for real estate agents: see whether ChatGPT, Gemini, Claude and Grok recommend you for your area, who they name instead, and what to fix.",
    asks: [
      "Best real estate agent in Tampa for first-time buyers",
      "Who sells the most homes in my neighbourhood?",
      "Realtor who speaks Mandarin in San Jose",
      "How much does a listing agent charge in Ohio?",
      "Top agent for luxury condos in Miami",
      "Should I sell my house now or wait, in Denver?",
    ],
    sources: "Answers about agents often draw on Zillow, Realtor.com, Google reviews and local news, as well as the agent’s own site and listings.",
    cites: ["Zillow", "Realtor.com", "Google reviews", "Local news", "Your website"],
    why: [
      { title: "They own a neighbourhood", body: "Agents with a page per area they know, saying what they know about it, match “agent in [neighbourhood]” questions.", icon: "pin" },
      { title: "Their reviews are where answers look", body: "Recent reviews on Zillow, Realtor.com and Google, in the clients’ own words.", icon: "listing" },
      { title: "They’re specific", body: "Who they help (first-time buyers, sellers, relocations), the languages they speak, the homes they’ve sold.", icon: "target" },
    ],
    fixes: [
      "Give each neighbourhood or town you work a page, with what you know about it.",
      "Say who you help: first-time buyers, sellers, relocations, luxury, investors.",
      "Keep your Zillow, Realtor.com and Google profiles complete, with recent reviews.",
      "Publish dated answers to local questions buyers ask, such as what homes in an area sell for.",
      "List your languages, your brokerage and your licence number.",
      "Add RealEstateAgent schema with the areas you serve.",
    ],
    faq: { q: "Isn’t this all about Zillow?", a: "Zillow and Realtor.com matter, and assistants do read them. But they read your own site too, and an agent with clear neighbourhood pages and plain answers gives them more to say. The free scan shows who they name in your area today." },
  },
  {
    slug: "roofers",
    name: "roofers",
    one: "a roofing company",
    schemaType: "RoofingContractor",
    h1: "After the storm, when they ask AI for a roofer, be the name it gives.",
    lede: "Storm damage, leaks, a full replacement: homeowners ask assistants who to trust, what it costs and who handles the insurance. Here’s what decides which roofers get named.",
    description:
      "AI visibility for roofing companies: see whether ChatGPT, Gemini, Claude and Grok recommend you, who they name instead, and what to fix.",
    asks: [
      "Best roofing company near me for storm damage",
      "Roof replacement cost in Dallas",
      "Who installs metal roofs in Nashville?",
      "Roofer that works with insurance claims",
      "GAF certified roofer near me",
      "Emergency roof leak repair, open now",
    ],
    sources: "Roofing answers tend to draw on Google reviews, the BBB, Angi and manufacturer directories such as GAF’s and Owens Corning’s contractor finders.",
    cites: ["Google reviews", "BBB", "Angi", "GAF finder", "Owens Corning finder"],
    why: [
      { title: "Certifications are visible", body: "Manufacturer certifications and warranties, in text and in the manufacturer’s own directory, are facts an assistant can repeat.", icon: "shield" },
      { title: "Insurance work is explained", body: "Homeowners ask who handles the claim. Roofers who explain how they work with insurers match that question.", icon: "question" },
      { title: "Proof from the area", body: "Project photos and reviews that name the town and the roof type.", icon: "pin" },
    ],
    fixes: [
      "Give each service its own page (replacement, repair, storm damage, metal, flat roofs) with the areas you cover.",
      "Show manufacturer certifications and warranties in text, and link to your listing in their directory.",
      "Explain step by step how you handle insurance claims.",
      "Caption project photos with the town and the roof type.",
      "Keep Google, BBB and Angi profiles complete and identical.",
      "Add RoofingContractor schema with areaServed and opening hours.",
    ],
    faq: { q: "Storm chasers get named too. How do we stand out?", a: "Assistants weigh what the web says over time: years of local reviews, a real address, certifications in the manufacturers’ directories. Make those easy to find and consistent, and you give an assistant reasons a newcomer can’t match." },
  },
];

/** The questions every trade asks; the trade's own one comes first. */
export function faqsFor(i: Industry): { q: string; a: string }[] {
  return [
    i.faq,
    {
      q: "Can I pay to be in the answer?",
      a: "Some assistants now show ads, labelled as sponsored and kept apart from the answer, but you can’t buy a place in the answer itself. Which businesses an assistant names depends on what the web says about them: their own website, their reviews and the directories it reads. That is what we work on.",
    },
    {
      q: "How long until it changes?",
      a: "Changes to your own website and schema can show within weeks; reviews and directory listings take longer. The " + AUDIT_PRICE + " audit includes a re-check after 30 days, asking the same questions again, so you see what moved. Nobody can promise a placement, and we don’t.",
    },
  ];
}

export const industryBySlug = (slug: string) => INDUSTRIES.find((i) => i.slug === slug);
