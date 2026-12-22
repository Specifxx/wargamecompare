// The first line of a list page is the answer (owner, 2026-12-22, AEO; DECISIONS.md): two kits, each with its price and its shop, the
// country, the day the prices were read, and our name. Free ChatGPT answers from a page's title and about 200 characters from the
// heading on, so what stands there is what it can quote. Only what the page itself shows: a shop's own price, in stock (or open for
// pre-order), never eBay or Amazon. Pure: tests/list-answer.test.ts.
import type { Summary } from "./data";
import { cheapestShop } from "./preorder-week";
import { formatPrice, type Region } from "./regions";
import type { ReleaseItem } from "./releases";
import { SITE_NAME } from "./site";
import { STORE_BY_KEY } from "./stores";
import type { Offer } from "./types";

export interface AnswerKit {
  name: string;
  /** As the page prints it: "£84.00". */
  price: string;
  shop: string;
  /** Printed in brackets after the shop: "RRP £105.00", "out 9 January 2027". */
  note?: string | null;
}

/** "22 December 2026" (UTC, the day the import read the shops), or null when it is not known. */
export function longDay(iso: string | null | undefined): string | null {
  const t = Date.parse(iso ?? "");
  return Number.isNaN(t) ? null : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** The two kits most shops have in stock: what people come to a list for, and prices more than one shop stands behind. */
export function mostStocked(items: readonly Summary[]): Summary[] {
  return items.filter((s) => s.inStock > 0 && s.best != null).sort((a, b) => b.inStock - a.inStock).slice(0, 2);
}

/** Each kit's cheapest shop today, with the RRP when it is dearer. A kit nobody has in stock is left out. */
export function stockedKits(items: readonly Summary[], region: Region): AnswerKit[] {
  return items.flatMap((s) => {
    const shop = STORE_BY_KEY.get(s.bestStore ?? "")?.name;
    return s.best != null && shop ? [{ name: s.product.name, price: formatPrice(s.best, region), shop, note: s.rrp && s.rrp > s.best ? `RRP ${formatPrice(s.rrp, region)}` : null }] : [];
  });
}

/** A price a second shop stands behind: the next shop asks at most a fifth more. A lone low price is often a wrong listing. */
export function backedUp(offers: readonly Offer[]): boolean {
  const byShop = new Map<string, number>();
  for (const o of offers) if (o.in) byShop.set(o.s, Math.min(o.p, byShop.get(o.s) ?? Infinity));
  const [first, second] = [...byShop.values()].sort((a, b) => a - b);
  return second != null && second <= first * 1.2;
}

/** For the home and sale pages, which are about no one list: the first two of `ranked` (most wanted first) with such a price. */
export function wantedKits(ranked: readonly Summary[], offersOf: (id: string) => readonly Offer[], region: Region): AnswerKit[] {
  const two: Summary[] = [];
  for (const s of ranked) if (two.length < 2 && s.inStock > 1 && backedUp(offersOf(s.product.id))) two.push(s);
  return stockedKits(two, region);
}

/** The same for kits on pre-order or just arrived: the cheapest shop that takes the order now, and the day a shop says it is out. */
export function releaseKits(items: readonly ReleaseItem[], offersOf: (id: string) => readonly Offer[], region: Region): AnswerKit[] {
  return items.slice(0, 10).flatMap((it) => {
    const best = cheapestShop(offersOf(it.product.id));
    const shop = best?.in ? STORE_BY_KEY.get(best.s)?.name : null;
    const out = longDay(it.preorder?.releaseDate);
    return best && shop ? [{ name: it.product.name, price: formatPrice(best.p, region), shop, note: out ? `out ${out}` : null }] : [];
  });
}

/** `what` opens the sentence ("Cheapest prices for Necrons in the UK"). Null with nothing to name: the page keeps its own opening. */
export function listAnswer(what: string, updatedAt: string | null | undefined, kits: readonly AnswerKit[]): string | null {
  if (!kits.length) return null;
  const day = longDay(updatedAt);
  const named = kits.slice(0, 2).map((k) => `${k.name} ${k.price} at ${k.shop}${k.note ? ` (${k.note})` : ""}`);
  return `${what}, checked by ${SITE_NAME}${day ? ` on ${day}` : ""}: ${named.join(", ")}.`.replace(/\.\.$/, ".");
}

const STORES_OF: Record<Region, string> = { us: "US", uk: "UK", au: "Australian", ca: "Canadian", nz: "New Zealand" };

/**
 * A home page names one kit, as its first line: "Cheapest Warhammer 40,000: Armageddon in UK stores on 22 December 2026: £166.00 at The
 * Gamers Lodge (RRP £185.00)." In its stores, not in the country: a seller on eBay may ask less.
 */
export function homeAnswer(region: Region, updatedAt: string | null | undefined, kits: readonly AnswerKit[]): string | null {
  const [k] = kits;
  const day = longDay(updatedAt);
  return k ? `Cheapest ${k.name} in ${STORES_OF[region]} stores${day ? ` on ${day}` : ""}: ${k.price} at ${k.shop}${k.note ? ` (${k.note})` : ""}.`.replace(/\.\.$/, ".") : null;
}

/**
 * A kit's page: the day, the price and the shop before the kit's name. The heading says the name right above, with the game, the army and
 * the box code under it, so said again first a long name put the price past what an index keeps. The page sets `price` in bold.
 */
export function kitAnswer(
  region: Region,
  updatedAt: string | null | undefined,
  kit: AnswerKit & { inStock: number; stores: number },
): { before: string; price: string; after: string } {
  const day = longDay(updatedAt);
  return {
    before: day ? `As of ${day}: ` : "",
    price: kit.price,
    after:
      ` at ${kit.shop} is the cheapest in-stock price in ${STORES_OF[region]} stores for ${kit.name}, ` +
      `in stock at ${kit.inStock} of ${kit.stores} ${kit.stores === 1 ? "store" : "stores"}${kit.note ? ` (${kit.note})` : ""}.`,
  };
}
