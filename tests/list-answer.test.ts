// The first line of a list page (lib/list-answer.ts; owner, 2026-12-22, AEO): free ChatGPT answers from the title and about 200
// characters from the heading on, so a price, its shop, the day and our name stand there, and only real ones.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { listAnswer, longDay, mostStocked, releaseKits, stockedKits } from "@/lib/list-answer";
import type { Summary } from "@/lib/data";
import type { ReleaseItem } from "@/lib/releases";
import { STORES } from "@/lib/stores";
import type { Offer, Product } from "@/lib/types";

const AT = "2026-12-22T01:49:34.978Z";
const [A, B] = STORES;
const product = (name: string) => ({ id: name.toLowerCase(), name, firstSeen: "2026-10-28" }) as unknown as Product;
const kit = (name: string, best: number | null, inStock: number, bestStore: string | null = A.key, rrp: number | null = null): Summary => ({ product: product(name), best, bestStore, inStock, stores: inStock + 3, rrp, off: null });
const offer = (s: string, p: number, open = true): Offer => ({ s, p, in: open, u: "/products/x", t: "" });

test("two kits, each with its price and shop, the country, the day and our name, inside what an index keeps", () => {
  const line = listAnswer("Cheapest prices for Necrons in the UK", AT, stockedKits(mostStocked([kit("Monolith", 9000, 4), kit("Warriors", 2550, 30, B.key, 3250), kit("Sold out", null, 0, null), kit("Scarabs", 1200, 12)]), "uk"));
  assert.equal(line, `Cheapest prices for Necrons in the UK, checked by WargameCompare on 22 December 2026: Warriors £25.50 at ${B.name} (RRP £32.50), Scarabs £12.00 at ${A.name}.`);
  assert.ok(line!.indexOf("£25.50") < 160);
});

test("nothing to name, no line; no day, no date; a shop that ends in a full stop gets no second one", () => {
  assert.equal(listAnswer("Cheapest prices for Necrons in the UK", AT, []), null);
  assert.equal(listAnswer("Deals", undefined, [{ name: "Box", price: "£1.00", shop: "Games Co." }]), "Deals, checked by WargameCompare: Box £1.00 at Games Co.");
  assert.equal(longDay(""), null);
  assert.equal(longDay("2027-01-09"), "9 January 2027");
});

test("an RRP is named only when it is dearer, and a shop we do not list is never named", () => {
  assert.equal(stockedKits([kit("Box", 5000, 3, A.key, 5000)], "au")[0].note, null);
  assert.deepEqual(stockedKits([kit("Box", 5000, 3, "not-a-store")], "au"), []);
});

test("a pre-order names the cheapest shop that takes the order now, never a sold-out one", () => {
  const items = [
    { product: product("Closed"), preorder: { stores: 2, releaseDate: null, cents: 100 }, cents: 100, stores: 2 },
    { product: product("Open"), preorder: { stores: 2, releaseDate: "2027-01-09", cents: 100 }, cents: 100, stores: 2 },
  ] as unknown as ReleaseItem[];
  const offers: Record<string, Offer[]> = { closed: [offer(A.key, 100, false)], open: [offer(A.key, 100, false), offer(B.key, 4500)] };
  assert.deepEqual(releaseKits(items, (id) => offers[id], "us"), [{ name: "Open", price: "US$45.00", shop: B.name, note: "out 9 January 2027" }]);
});

test("every list page puts the line straight under its heading", () => {
  for (const f of ["src/components/HubPage.tsx", "src/components/CompareLanding.tsx", "src/app/[region]/deals/page.tsx", "src/app/[region]/pre-orders/page.tsx", "src/app/[region]/new-releases/page.tsx"]) {
    assert.ok(existsSync(f), f);
    assert.match(readFileSync(f, "utf8"), /lead=\{\s*<>\s*\{answer && <p data-answer="" className="mb-2 text-ink">\{answer\}<\/p>\}/, f);
  }
});
