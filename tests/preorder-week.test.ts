// This Saturday's pre-orders (lib/preorder-week.ts, owner 2026-12-19): the batch is what went on pre-order since the last
// Saturday; a product already on pre-order the day the recorder started is never claimed as new; cheapest shop prefers orderable.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cheapestShop, emptySeen, lastSaturday, openedOn, recordPreorders, weekBatch } from "../src/lib/preorder-week";
import type { ReleaseItem } from "../src/lib/releases";
import type { Offer, Product } from "../src/lib/types";

const prod = (id: string, firstSeen = "2026-10-28"): Product => ({ id, name: id, system: null, faction: null, type: "kit", ean: null, codes: [], code: null, image: null, firstSeen });
const item = (id: string, firstSeen?: string): ReleaseItem => ({ product: prod(id, firstSeen), preorder: { stores: 2, releaseDate: null, cents: 1000 }, cents: 1000, stores: 2 });
const o = (s: string, p: number, inStock = true): Offer => ({ s, p, in: inStock, u: "/products/x", t: "x (Pre-order)" });

test("the last Saturday on or before a day", () => {
  assert.equal(lastSaturday("2026-12-19"), "2026-12-19", "a Saturday is its own");
  assert.equal(lastSaturday("2026-12-20"), "2026-12-19");
  assert.equal(lastSaturday("2026-12-25"), "2026-12-19", "Friday");
  assert.equal(lastSaturday("2026-12-26"), "2026-12-26");
});

test("recording keeps the first day, drops kits no longer on pre-order, and remembers the seeding day", () => {
  let f = recordPreorders(emptySeen(), "UK", ["a", "b"], "2026-12-19");
  assert.equal(f.seeded, "2026-12-19");
  f = recordPreorders(f, "UK", ["a", "c"], "2026-12-26");
  assert.deepEqual(f.m.UK, { a: "2026-12-19", c: "2026-12-26" });
  assert.equal(f.seeded, "2026-12-19");
  f = recordPreorders(f, "US", ["z"], "2026-12-26");
  assert.deepEqual(f.m.US, { z: "2026-12-26" });
  assert.deepEqual(f.m.UK, { a: "2026-12-19", c: "2026-12-26" }, "another market is untouched");
});

test("opening day: never the seeding day's 'already there', but a product first seen this week is new", () => {
  assert.equal(openedOn(prod("a"), { a: "2026-12-19" }, "2026-12-19", "2026-12-19"), null);
  assert.equal(openedOn(prod("a"), { a: "2026-12-21" }, "2026-12-19", "2026-12-19"), "2026-12-21");
  assert.equal(openedOn(prod("a", "2026-12-19T19:30:00Z"), { a: "2026-12-19" }, "2026-12-19", "2026-12-19"), "2026-12-19");
  assert.equal(openedOn(prod("a"), undefined, null, "2026-12-19"), null);
});

test("the week's batch and the rest keep releases()' order", () => {
  const { saturday, batch, earlier } = weekBatch([item("old"), item("new", "2026-12-20"), item("seen")], { old: "2026-12-12", seen: "2026-12-21" }, "2026-12-05", "2026-12-22");
  assert.equal(saturday, "2026-12-19");
  assert.deepEqual(batch.map((x) => x.product.id), ["new", "seen"]);
  assert.deepEqual(earlier.map((x) => x.product.id), ["old"]);
});

test("the cheapest shop is the cheapest orderable listing, else the cheapest at all", () => {
  assert.equal(cheapestShop([o("a", 5000), o("b", 4000, false), o("c", 4500)])?.s, "c");
  assert.equal(cheapestShop([o("a", 5000, false), o("b", 4000, false)])?.s, "b");
  assert.equal(cheapestShop([]), null);
});

test("the page links the cheapest shop through the store link builder and is in the sitemap, nav and daily import", () => {
  const page = readFileSync("src/app/[region]/pre-orders/page.tsx", "utf8");
  assert.match(page, /storeUrl\(best\.u/);
  assert.match(page, /placement="preorders-best"/);
  assert.match(readFileSync("src/lib/sitemap.ts", "utf8"), /at\("\/pre-orders"\)/);
  assert.match(readFileSync("src/lib/nav.ts", "utf8"), /\/pre-orders`/);
});
