// THE GOOGLE CORE (owner, 2026-12-31: "lets cut down on stuff to make our SEO better - less is more"; DECISIONS.md). Of the 2,423 addresses
// we listed, Google had shown 283 in 90 days, 40 of them ten times or more, and 27 had a click. So Google is asked to read one country's
// pages in full (the US, the default copy), every country's home and Black Friday page, and at nothing else. Every other page stays live,
// linked and open to every other engine: Bing, ChatGPT and the rest see no difference.
//
// ONE RULE, read by each page's robots tag (googleRobots), by hreflang (lib/seo.ts) and by the sitemap Google reads, so they cannot disagree.
// IndexNow still sends the others the full list (sitemapPart). STABLE on purpose: never by today's stock or price. To undo everything at
// once: GOOGLE_CORE_ONLY = false. tests/google-core.test.ts.
import type { Metadata } from "next";

export const GOOGLE_CORE_ONLY = true;

/** The one country whose pages Google reads in full; the others are near copies with other shops. */
export const CORE_REGION = "us";
/** Pages of every country that people did reach from Google. */
const EVERY_REGION: ReadonlySet<string> = new Set(["", "black-friday"]);
const CORE_SECTIONS: ReadonlySet<string> = new Set([
  "deals", "pre-orders", "new-releases", "stores", "guides", "cyber-monday", "boxing-day", "january-sales", "lunar-new-year",
  "compare-warhammer-prices", "compare-warhammer-40000-prices", "compare-age-of-sigmar-prices",
]);
/** The kinds of box people search for by name. Single kits, paints and tools stay out. */
export const CORE_TYPES: ReadonlySet<string> = new Set(["combat-patrols", "starter-sets", "army-sets"]);

/** A path does not say what a product is: every US product answers true here, and its page and the sitemap ask productInGoogleCore. */
export function pathInGoogleCore(path: string): boolean {
  if (!GOOGLE_CORE_ONLY) return true;
  const [region = "", section = "", slug = "", ...rest] = path.split(/[?#]/)[0].split("/").filter(Boolean);
  if (!/^[a-z]{2}$/.test(region)) return true;
  if (!slug && EVERY_REGION.has(section)) return true;
  if (region !== CORE_REGION || rest.length) return false;
  if (!slug) return CORE_SECTIONS.has(section);
  return ["p", "guides", "game", "type", "faction"].includes(section);
}

export function productInGoogleCore(region: string, type: string | null | undefined): boolean {
  return !GOOGLE_CORE_ONLY || (region === CORE_REGION && !!type && CORE_TYPES.has(type));
}

// "none" is Google's own word for noindex, nofollow, and it is written that way on purpose (2027-01-01): Brave, whose search answers for
// Claude, finds pages through its browser and drops any page whose <head> holds the letters "noindex", whoever they are addressed to
// (brave/web-discovery-project, "no-index check"). So never spell it out here. DECISIONS.md, 2027-01-01.
/** Hidden from Google by name, open to every other engine. */
export const NOT_FOR_GOOGLE: NonNullable<Metadata["robots"]> = { index: true, follow: true, googleBot: "none" };

/** A page's robots tag, to be spread into its metadata: nothing for a page Google is asked to read, so it keeps the layout's own. */
export function googleRobots(keep: boolean): Pick<Metadata, "robots"> {
  return keep ? {} : { robots: NOT_FOR_GOOGLE };
}
