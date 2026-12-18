import type { TradeArtName } from "@/components/art/TradeArt";

/**
 * Starting values for "What is one missed customer worth?" (MissedValue).
 * They are only where the sliders start, and the calculator says so: the
 * visitor moves them to their own numbers. Nothing here is a statistic.
 */
export type MissedTrade = {
  /** The chip's label on the home page's calculator. */
  label: string;
  /** The hero's "I run a…" chip: one short word. */
  short: string;
  /** "dentists": the trade in a sentence ("How AI picks dentists"). */
  who: string;
  /** "patient": what one customer is called in this trade. */
  noun: string;
  nouns: string;
  /** What one new customer is worth, where the slider starts, and its range. */
  value: number;
  max: number;
  step: number;
  /** Customers a month who ask AI and pick someone else, where the slider starts. */
  missed: number;
};

export const MISSED_TRADES: Record<TradeArtName, MissedTrade> = {
  dentists: { short: "Dentist", who: "dentists", label: "Dentist", noun: "patient", nouns: "patients", value: 1200, max: 6000, step: 50, missed: 3 },
  "home-services": { short: "Plumber", who: "plumbers and HVAC firms", label: "Plumber or HVAC", noun: "customer", nouns: "customers", value: 450, max: 4000, step: 25, missed: 4 },
  "law-firms": { short: "Law firm", who: "law firms", label: "Law firm", noun: "client", nouns: "clients", value: 3500, max: 20000, step: 250, missed: 2 },
  restaurants: { short: "Restaurant", who: "restaurants", label: "Restaurant", noun: "regular", nouns: "regulars", value: 300, max: 2000, step: 10, missed: 10 },
  clinics: { short: "Clinic", who: "clinics and med spas", label: "Clinic or med spa", noun: "client", nouns: "clients", value: 900, max: 6000, step: 50, missed: 3 },
  "real-estate": { short: "Realtor", who: "real estate agents", label: "Real estate", noun: "client", nouns: "clients", value: 7500, max: 30000, step: 500, missed: 1 },
  roofers: { short: "Roofer", who: "roofers", label: "Roofer", noun: "job", nouns: "jobs", value: 9000, max: 30000, step: 500, missed: 1 },
};

/** The order of the chips on the home page. */
export const MISSED_ORDER: TradeArtName[] = ["dentists", "home-services", "law-firms", "restaurants", "clinics", "real-estate", "roofers"];

/** The most customers a month the slider allows. */
export const MISSED_MAX = 30;
