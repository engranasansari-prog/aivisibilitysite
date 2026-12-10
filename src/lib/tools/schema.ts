import { nameFrom, type SiteFacts } from "./facts";

/**
 * The structured-data check: which schema.org entities the homepage's
 * JSON-LD declares, whether the business is described the way assistants and
 * Google read it, and a block to paste that fills the gaps — built only from
 * the existing markup and facts the page itself shows. Missing facts stay as
 * [brackets] for the owner to fill in; nothing is guessed.
 */

export type Entity = { types: string[]; name: string | null; props: string[]; data: Record<string, unknown> };
export type CheckStatus = "pass" | "warn" | "fail";
export type Check = { id: string; status: CheckStatus; title: string; detail: string };
export type SchemaReport = {
  url: string;
  blocks: number;
  invalid: string[];
  entities: { types: string[]; name: string | null; props: string[] }[];
  microdata: string[];
  business: { types: string[]; name: string | null; local: boolean } | null;
  checks: Check[];
  passed: number;
  suggestion: string;
};

const ORG_ONLY = new Set(["Organization", "Corporation", "NGO", "OnlineBusiness", "OnlineStore", "NewsMediaOrganization", "EducationalOrganization", "GovernmentOrganization", "Brand"]);
const LOCAL_EXACT = new Set([
  "LocalBusiness", "ProfessionalService", "Dentist", "Physician", "Attorney", "Notary", "Plumber", "Electrician", "RoofingContractor",
  "HVACBusiness", "Locksmith", "GeneralContractor", "HousePainter", "MovingCompany", "Bakery", "Florist", "Winery", "Brewery", "BarOrPub",
  "CafeOrCoffeeShop", "Restaurant", "FastFoodRestaurant", "Hotel", "Motel", "DaySpa", "BeautySalon", "HairSalon", "NailSalon", "AutoRepair",
  "AutoDealer", "RealEstateAgent", "Optician", "Pharmacy", "VeterinaryCare", "MedicalClinic", "Hospital", "ChildCare", "Library",
  "LegalService", "AccountingService", "InsuranceAgency", "TravelAgency", "HealthClub", "ExerciseGym", "DryCleaningOrLaundry",
]);
const isLocal = (t: string) => LOCAL_EXACT.has(t) || /(Business|Store|Shop|Restaurant|Clinic|Contractor|Salon|Agency|Service)$/.test(t);
const isBusiness = (t: string) => ORG_ONLY.has(t) || isLocal(t);

const typesOf = (o: Record<string, unknown>): string[] => {
  const t = o["@type"];
  const list = Array.isArray(t) ? t : t ? [t] : [];
  return list.filter((x): x is string => typeof x === "string").map((x) => x.replace(/^https?:\/\/schema\.org\//, ""));
};

/** Every typed entity a JSON-LD block declares at its top level (arrays and @graph flattened). */
function topEntities(v: unknown): Record<string, unknown>[] {
  if (Array.isArray(v)) return v.flatMap(topEntities);
  if (!v || typeof v !== "object") return [];
  const o = v as Record<string, unknown>;
  if (Array.isArray(o["@graph"])) return topEntities(o["@graph"]);
  return typesOf(o).length ? [o] : [];
}

const has = (o: Record<string, unknown>, k: string) => {
  const v = o[k];
  return v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0);
};

function str(v: unknown): string | null {
  if (typeof v === "string") return v.trim() || null;
  if (v && typeof v === "object" && typeof (v as Record<string, unknown>).url === "string") return String((v as Record<string, unknown>).url);
  return null;
}

export function checkSchema(facts: SiteFacts): SchemaReport {
  const invalid: string[] = [];
  const entities: Entity[] = [];
  facts.jsonLd.forEach((raw, i) => {
    try {
      // Some CMSs wrap the JSON in CDATA or HTML comments.
      const json = raw.replace(/^\s*(<!--|\/\*\s*<!\[CDATA\[\s*\*\/)/, "").replace(/(-->|\/\*\s*\]\]>\s*\*\/)\s*$/, "");
      for (const o of topEntities(JSON.parse(json))) {
        entities.push({ types: typesOf(o), name: str(o.name), props: Object.keys(o).filter((k) => !k.startsWith("@")), data: o });
      }
    } catch (e) {
      invalid.push(`Block ${i + 1}: ${e instanceof Error ? e.message.slice(0, 120) : "not valid JSON"}`);
    }
  });

  const biz = entities.find((e) => e.types.some(isLocal)) ?? entities.find((e) => e.types.some(isBusiness)) ?? null;
  const local = Boolean(biz?.types.some(isLocal));
  const site = entities.find((e) => e.types.includes("WebSite"));
  const faq = entities.find((e) => e.types.includes("FAQPage"));
  const b = biz?.data ?? {};
  const checks: Check[] = [];
  const add = (id: string, status: CheckStatus, title: string, detail: string) => checks.push({ id, status, title, detail });

  if (invalid.length) add("valid", "fail", "Broken structured data", `${invalid.length} block${invalid.length > 1 ? "s" : ""} can’t be read at all, so machines ignore ${invalid.length > 1 ? "them" : "it"}: ${invalid[0]}`);
  if (!biz) {
    add(
      "business",
      "fail",
      "No business described",
      facts.jsonLd.length
        ? "Your page has structured data, but none of it says who the business is (an Organization or LocalBusiness). That is the block assistants and Google use to tie your name, site and profiles together."
        : "Your homepage has no JSON-LD at all. Assistants and Google then have to guess who you are, where you are and how to reach you from the page text.",
    );
  } else {
    add("business", "pass", `Business described as ${biz.types.join(", ")}`, local ? "A local business type, which is right if customers visit you or you serve an area." : "If customers visit you or you serve an area, a LocalBusiness type (or a specific one such as Dentist or Plumber) says more.");
    add("name", has(b, "name") ? "pass" : "fail", has(b, "name") ? `Name: ${str(b.name)}` : "No name", has(b, "name") ? "The name assistants should use for you." : "Without a name the block can’t be matched to your business.");
    add("url", has(b, "url") ? "pass" : "warn", has(b, "url") ? "Website address given" : "No website address", has(b, "url") ? "Ties the business to this site." : "Add url so the business and this website are known to be the same thing.");
    add("logo", has(b, "logo") || has(b, "image") ? "pass" : "warn", has(b, "logo") || has(b, "image") ? "Logo or image given" : "No logo", has(b, "logo") || has(b, "image") ? "Lets search and assistants show the right picture." : "Add logo (a square image URL) so the right one is shown with your name.");
    add("description", has(b, "description") ? "pass" : "warn", has(b, "description") ? "Description given" : "No description", has(b, "description") ? "A plain summary assistants can repeat." : "Add one or two sentences on what you do and for whom: it’s the summary an assistant can repeat.");
    const profiles = Array.isArray(b.sameAs) ? b.sameAs.length : has(b, "sameAs") ? 1 : 0;
    add(
      "sameAs",
      profiles ? "pass" : "warn",
      profiles ? `${profiles} profile${profiles > 1 ? "s" : ""} linked (sameAs)` : "No profiles linked",
      profiles
        ? "Your Google, Yelp or social profiles are tied to this business."
        : facts.socials.length
          ? `Your page links to ${facts.socials.length} profile${facts.socials.length > 1 ? "s" : ""} (${facts.socials.slice(0, 2).map((u) => new URL(u).hostname.replace(/^www\./, "")).join(", ")}) that the markup doesn’t list. Add them as sameAs so assistants know they’re you.`
          : "List your Google Business Profile, Yelp and social profiles as sameAs, so assistants know they’re you.",
    );
    const contact = has(b, "telephone") || has(b, "email") || has(b, "contactPoint");
    add("contact", contact ? "pass" : "warn", contact ? "Contact details given" : "No phone or email", contact ? "Assistants can tell people how to reach you." : facts.phones.length ? `Your page shows ${facts.phones[0]}, but the markup doesn’t. Add it as telephone.` : "Add telephone (and email) so assistants can say how to reach you.");
    if (local) {
      const addr = b.address as Record<string, unknown> | undefined;
      const hasAddr = Boolean(addr && typeof addr === "object" ? has(addr, "addressLocality") || has(addr, "streetAddress") : typeof addr === "string" && addr);
      add("address", hasAddr ? "pass" : "fail", hasAddr ? "Address given" : "No address", hasAddr ? "Assistants can place you in the right town for “near me” questions." : "A local business needs its address (at least the town) to show up for “near me” and “in [city]” questions.");
      const hours = has(b, "openingHoursSpecification") || has(b, "openingHours");
      add("hours", hours ? "pass" : "warn", hours ? "Opening hours given" : "No opening hours", hours ? "Answers to “open now” and “open on Sunday” can include you." : "Add your opening hours: people ask assistants who is open now, or on Sundays.");
    }
  }
  add("website", site ? "pass" : "warn", site ? "Site name declared (WebSite)" : "No WebSite block", site ? "Tells Google and assistants what your site is called." : "A small WebSite block tells Google and assistants what your site is called.");
  add("faq", faq ? "pass" : "warn", faq ? "Questions and answers marked up (FAQPage)" : "No questions and answers marked up", faq ? "Your answers to common questions are labelled as such." : "If your site answers common questions, FAQPage markup labels them as questions and answers, which is the form assistants quote.");

  return {
    url: facts.url,
    blocks: facts.jsonLd.length,
    invalid,
    entities: entities.slice(0, 12).map(({ types, name, props }) => ({ types, name, props })),
    microdata: facts.microdataTypes,
    business: biz ? { types: biz.types, name: biz.name, local } : null,
    checks,
    passed: checks.filter((c) => c.status === "pass").length,
    suggestion: suggestBlock(facts, biz?.data ?? null, local),
  };
}

/** A complete block to paste: their existing values first, then facts from the page, then [brackets]. */
export function suggestBlock(facts: SiteFacts, existing: Record<string, unknown> | null, local: boolean): string {
  const e = existing ?? {};
  const name = str(e.name) ?? nameFrom(facts);
  const type = typesOf(e)[0] ?? (local ? "LocalBusiness" : "Organization");
  const sameAs = Array.from(new Set([...(Array.isArray(e.sameAs) ? (e.sameAs as unknown[]).filter((x): x is string => typeof x === "string") : str(e.sameAs) ? [str(e.sameAs)!] : []), ...facts.socials])).slice(0, 10);
  const org: Record<string, unknown> = {
    "@type": type,
    "@id": `${facts.origin}/#organization`,
    name,
    url: str(e.url) ?? `${facts.origin}/`,
    logo: str(e.logo) ?? (facts.icon || facts.ogImage || "[URL of your logo, a square image]"),
    description: str(e.description) ?? (facts.description || `[One or two sentences: what ${name} does and for whom.]`),
    telephone: str(e.telephone) ?? facts.phones[0] ?? "[your phone number]",
  };
  if (facts.emails[0] || has(e, "email")) org.email = str(e.email) ?? facts.emails[0];
  org.sameAs = sameAs.length ? sameAs : ["[your Google Business Profile URL]", "[your Facebook, Instagram or LinkedIn URL]"];
  if (local || isLocal(type)) {
    org.address = has(e, "address")
      ? e.address
      : { "@type": "PostalAddress", streetAddress: "[street]", addressLocality: "[town or city]", addressRegion: "[state or region]", postalCode: "[postcode]", addressCountry: "[country code, e.g. US]" };
    org.openingHoursSpecification = has(e, "openingHoursSpecification")
      ? e.openingHoursSpecification
      : [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "[09:00]", closes: "[17:00]" }];
  }
  const block = {
    "@context": "https://schema.org",
    "@graph": [org, { "@type": "WebSite", "@id": `${facts.origin}/#website`, name, url: `${facts.origin}/`, publisher: { "@id": `${facts.origin}/#organization` } }],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(block, null, 2).replace(/</g, "\\u003c")}\n</script>`;
}
