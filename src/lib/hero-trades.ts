/**
 * The made-up examples the home page uses to show an AI answer: the hero
 * phone (`HeroPhone`) cycles through them, and the home page's share picture
 * (`src/lib/share-card.tsx`) shows one. Every business named here is
 * invented, and wherever these appear they are labelled as an example.
 */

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
