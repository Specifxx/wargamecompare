// The first line of a list page (lib/list-answer.ts; owner, 2026-12-22, AEO): free ChatGPT answers from the title and about 200
// characters from the heading on, so a price, its shop, the day and our name stand there, and only real ones.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { backedUp, homeAnswer, kitAnswer, listAnswer, longDay, mostStocked, releaseKits, stockedKits, wantedKits } from "@/lib/list-answer";
import { meta, offersFor, summariesFor, type Summary } from "@/lib/data";
import { rankSummaries } from "@/lib/home-demand";
import { REGION_LIST } from "@/lib/regions";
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

test("the home and sale pages name the kits people want most, at a price a second shop stands behind", () => {
  assert.equal(backedUp([offer(A.key, 16300), offer(B.key, 21314)]), false, "a third below the next shop: often a wrong listing");
  assert.equal(backedUp([offer(A.key, 17850), offer(B.key, 19999)]), true);
  assert.equal(backedUp([offer(A.key, 17850), offer(A.key, 17900), offer(B.key, 17900, false)]), false, "one shop twice, or a sold-out one, is no second shop");
  const offers: Record<string, Offer[]> = { lone: [offer(A.key, 4000), offer(B.key, 6600)], starter: [offer(A.key, 17850), offer(B.key, 19999)], commander: [offer(A.key, 3100), offer(B.key, 3150)], monolith: [offer(A.key, 9000), offer(B.key, 9100)] };
  const ranked = [kit("Lone", 4000, 2), kit("Starter", 17850, 2, A.key, 25500), kit("Commander", 3100, 2), kit("Monolith", 9000, 2)];
  const kits = wantedKits(ranked, (id) => offers[id], "us");
  assert.deepEqual(kits.map((k) => `${k.name} ${k.price}`), ["Starter US$178.50", "Commander US$31.00"]);
  assert.equal(homeAnswer("us", AT, kits), `Cheapest Starter in US stores on 22 December 2026: US$178.50 at ${A.name} (RRP US$255.00).`);
  assert.equal(homeAnswer("us", AT, []), null);
});

test("every country's home page has a line today, its first kit inside the first 200 characters", () => {
  for (const r of REGION_LIST) {
    const kits = wantedKits(rankSummaries(summariesFor(r.region).filter((s) => s.inStock > 0)), (id) => offersFor(id, r.region), r.region);
    const line = homeAnswer(r.region, meta().updatedAt, kits);
    assert.match(line!.slice(0, 200), new RegExp(`^Cheapest .+ in (US|UK|Australian|Canadian|New Zealand) stores on \\d+ \\w+ 20\\d\\d: \\S*[£$]\\d[\\d,.]* at \\S`), r.region);
  }
  for (const f of ["src/app/(site)/page.tsx", "src/app/[region]/page.tsx", "src/components/SaleSeasonPage.tsx"]) assert.match(readFileSync(f, "utf8"), /data-answer=""/, f);
});

test("every list page puts the line straight under its heading", () => {
  for (const f of ["src/components/HubPage.tsx", "src/components/CompareLanding.tsx", "src/app/[region]/deals/page.tsx", "src/app/[region]/pre-orders/page.tsx", "src/app/[region]/new-releases/page.tsx"]) {
    assert.ok(existsSync(f), f);
    assert.match(readFileSync(f, "utf8"), /lead=\{\s*<>\s*\{answer && <p data-answer="" className="mb-2 text-ink">\{answer\}<\/p>\}/, f);
  }
});

test("a kit's page says the day, the price and the shop before the name its heading already says", () => {
  const said = (over: Partial<Parameters<typeof kitAnswer>[2]> = {}, region: "uk" | "au" = "uk", at: string | null = AT) => {
    const l = kitAnswer(region, at, { name: "Combat Patrol: Necrons", price: "£76.50", shop: B.name, note: "RRP £95.00", inStock: 12, stores: 14, ...over });
    return `${l.before}${l.price}${l.after}`;
  };
  assert.equal(said(), `As of 22 December 2026: £76.50 at ${B.name} is the cheapest in-stock price in UK stores for Combat Patrol: Necrons, in stock at 12 of 14 stores (RRP £95.00).`);
  assert.equal(said({ price: "A$1.00", note: null, inStock: 1, stores: 1 }, "au", null), `A$1.00 at ${B.name} is the cheapest in-stock price in Australian stores for Combat Patrol: Necrons, in stock at 1 of 1 store.`);
  const page = readFileSync("src/app/[region]/p/[slug]/page.tsx", "utf8");
  assert.ok(page.indexOf("{line.before}") > page.indexOf("<h1"));
  assert.ok(page.indexOf("{line.before}") < page.indexOf("<StockPill"), "nothing but the kit's facts between the heading and the line");
});
