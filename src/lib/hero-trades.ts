/**
 * The made-up examples the home page uses to show an AI answer: the hero
 * phone (`HeroPhone`) cycles through them, and the home page's share picture
 * (`src/lib/share-card.tsx`) shows one. Every business named here is
 * invented, and wherever these appear they are labelled as an example.
 */

import type { TradeArtName } from "@/components/art/TradeArt";

export type Listing = { name: string; note: string };
export type Trade = {
  /** The question typed into the assistant. */
  ask: string;
  /** The answer's first line. */
  lead: string;
  /** What the visitor's business is called in this trade. */
  you: string;
  youNote: string;
  /** The three others the answer names before the fix. */
  others: [Listing, Listing, Listing];
};

export const TRADES: Trade[] = [
  {
    ask: "Best dentist near me?",
    lead: "Three dentists near you with great reviews:",
    you: "Your Practice",
    youNote: "Crowns in one visit, evening hours",
    others: [
      { name: "Juniper Lane Dental", note: "Open Saturdays, same-day crowns" },
      { name: "Copperleaf Dental Studio", note: "Gentle with nervous patients" },
      { name: "Harbor & Pine Dentistry", note: "Takes most insurance" },
    ],
  },
  {
    ask: "Best family lawyer near me?",
    lead: "Three family lawyers near you with great reviews:",
    you: "Your Firm",
    youNote: "Fixed fees, plain answers",
    others: [
      { name: "Ashcombe & Reyes Law", note: "Free first consultation" },
      { name: "Wrenfield Family Law", note: "Divorce and custody cases" },
      { name: "Pellow Stanton Legal", note: "Evening and weekend calls" },
    ],
  },
  {
    ask: "Best place to eat near me?",
    lead: "Three places near you with great reviews:",
    you: "Your Restaurant",
    youNote: "Fresh pasta, a quiet patio",
    others: [
      { name: "Quince & Ember", note: "Wood-fired, open late" },
      { name: "Tamsin’s Table", note: "Great for groups" },
      { name: "Little Bramble Kitchen", note: "Plenty of vegan dishes" },
    ],
  },
  {
    ask: "Best roofer near me?",
    lead: "Three roofers near you with great reviews:",
    you: "Your Company",
    youNote: "Quotes within a day, tidy crews",
    others: [
      { name: "Kestrel Ridge Roofing", note: "Free roof inspections" },
      { name: "Tallowmere Roof Co.", note: "Storm repairs, fully insured" },
      { name: "Brackenfield Roofing", note: "Ten-year workmanship warranty" },
    ],
  },
];

/**
 * One example per trade page (`/for/<slug>`): the phone there asks for that
 * trade only. Four are the hero's own; the other three are made up the same
 * way. Every business named is invented.
 */
export const TRADE_PHONES: Record<TradeArtName, Trade> = {
  dentists: TRADES[0],
  "law-firms": TRADES[1],
  restaurants: TRADES[2],
  roofers: TRADES[3],
  "home-services": {
    ask: "Best plumber near me?",
    lead: "Three plumbers near you with great reviews:",
    you: "Your Company",
    youNote: "Same-day call-outs, upfront prices",
    others: [
      { name: "Fernhill Plumbing & Heat", note: "Open 24/7 for emergencies" },
      { name: "Bluecastle Pipeworks", note: "Water heaters fitted fast" },
      { name: "Ottery Brook Plumbing", note: "Licensed and insured" },
    ],
  },
  clinics: {
    ask: "Best med spa near me?",
    lead: "Three med spas near you with great reviews:",
    you: "Your Clinic",
    youNote: "Nurse injectors, free consultations",
    others: [
      { name: "Larkspur Aesthetics", note: "Botox and fillers, evening slots" },
      { name: "Willowmere Skin Clinic", note: "Laser treatments, clear prices" },
      { name: "Saffron Hill Med Spa", note: "Gentle with first-timers" },
    ],
  },
  "real-estate": {
    ask: "Best real estate agent near me?",
    lead: "Three agents near you with great reviews:",
    you: "Your Agency",
    youNote: "Knows the local schools, quick replies",
    others: [
      { name: "Hollis & Grey Realty", note: "Lots of recent sales nearby" },
      { name: "Marlowe Street Homes", note: "First-time buyer friendly" },
      { name: "Cinderford Property Group", note: "Free home valuations" },
    ],
  },
};
