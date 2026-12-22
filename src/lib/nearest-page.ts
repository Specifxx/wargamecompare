// Where a product address the catalogue does not know goes (2026-12-22, DECISIONS.md "No dead ends"). They were 404s: people, search
// engines and AI assistants opened about 150 of them a day, nearly all for a box we still list under another address
// (/uk/p/combat-patrol-astra-militarum-3316). The same box when its name is the same, else the page of the faction, game or kind of
// product the address names. An address that names nothing we know is still a 404. The same idea as MTG Compare's and DexCompare's.
import { factionOf, systemOf, TYPES } from "./catalog";
import { allProducts, summaryOf } from "./data";
import { titleKey } from "./identify";
import type { Region } from "./regions";
import type { Product } from "./types";

/** An address without what the import adds to a name already taken: a box code ("...-70-16") or a number ("...-3316"). A year stays. */
export function baseOf(id: string): string {
  return id.replace(/-(?!20[0-4]\d$)\d{4,5}$/, "").replace(/-\d{1,3}-\d{1,3}$/, "") || id;
}

/** The address as the title rules read a shop's title: spaces, "40,000" with its comma, and one word for a hardback. */
function wordsOf(base: string): string {
  return base.replace(/-/g, " ").replace(/\b40 000\b/g, "40,000").replace(/\bhardcover\b/g, "hardback");
}

const rawWords = (s: string) => new Set(s.toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean));

/**
 * The product an old address was for, or null: the one kept under the same address without its number, or whose cleaned name
 * (lib/identify.ts) has exactly the address's words. Never across two games. Of several, the closest wording first, then one shops
 * here list, then the most shops. Pure.
 */
export function sameProduct(id: string, products: readonly Product[], storesHere: (id: string) => number): Product | null {
  const base = baseOf(id);
  const words = wordsOf(base);
  const key = titleKey(words);
  const system = systemOf(words)?.slug ?? null;
  const mine = rawWords(words);
  const likeness = (p: Product) => {
    const theirs = rawWords(p.name);
    const shared = [...mine].filter((w) => theirs.has(w)).length;
    return shared / (mine.size + theirs.size - shared);
  };
  // A novel's title may name the game it is set in: the two shelves are one here.
  const oneGame = (p: Product) => !system || !p.system || p.system === system || [system, p.system].includes("black-library");
  const found = products
    .filter((p) => (baseOf(p.id) === base || (key !== "" && titleKey(p.name) === key)) && oneGame(p))
    .map((p) => ({ p, like: likeness(p), stores: storesHere(p.id) }))
    .sort((a, b) => b.like - a.like || b.stores - a.stores || a.p.id.localeCompare(b.p.id));
  return found[0]?.p ?? null;
}

/** Games whose own page is a better answer than a kind of product across every game (their dice, books and starter sets are listed there). */
const WIDE = new Set(["warhammer-40k", "age-of-sigmar", "citadel"]);

/** The list an address names: its faction's, its game's or its kind of product's, or null when it names none. Pure. */
export function listFor(id: string): string | null {
  const words = wordsOf(baseOf(id));
  // Stores write a paint as "Layer: Troll Slayer Orange"; the address has lost the colon. Paint names borrow army names, so this goes first.
  if (/^(base|layer|shade|contrast|dry|technical|air|spray)\b/.test(words)) return "/type/paints";
  const system = systemOf(words)?.slug ?? null;
  const faction = factionOf(words, system);
  if (faction) return `/faction/${faction.slug}`;
  const type = TYPES.find((t) => t.re?.test(words));
  if (type && (!system || WIDE.has(system))) return `/type/${type.slug}`;
  return system ? `/game/${system}` : null;
}

/** For the product page: the same product's address ("same", for good) or the nearest list ("near", for now), or null (a 404). */
export function pageForUnknownProduct(id: string, region: Region): { kind: "same" | "near"; path: string } | null {
  const p = sameProduct(id, allProducts(), (x) => summaryOf(x, region)?.stores ?? 0);
  if (p) return { kind: "same", path: `/${region}/p/${p.id}` };
  const list = listFor(id);
  return list ? { kind: "near", path: `/${region}${list}` } : null;
}
