// Owner, 2026-12-02 (DexCompare mobile review, BUG-02): the cheapest row leads the list with a big BEST PRICE badge,
// whoever it is — a store, eBay or Amazon — and the paid rows that are not the cheapest sit in a labelled
// "Sponsored" area below the stores, never above them. Source guard.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the cheapest row leads and the paid rows sit in a labelled Sponsored area below the stores", () => {
  const s = readFileSync(new URL("../src/components/PriceList.tsx", import.meta.url), "utf8");
  // The cheapest row overall leads: a paid eBay/Amazon winner first, else the cheapest store.
  assert.match(s, /const leadPaid = ebay\.cheapest \? "ebay" : amazon\?\.cheapest \? "amazon" : null;/);
  assert.match(s, /const leadStore = !leadPaid \? bestStore : null;/);
  assert.match(s, /aria-label="Sponsored"/);
  assert.ok(s.indexOf("visibleStores.map") < s.indexOf('aria-label="Sponsored"'), "stores before the Sponsored area");
  assert.match(s, /const BEST_BADGE = "or-best";/);
  assert.match(s, /★ Best price/);
  // One cheapest badge only: a store loses it when a paid row wins it (lib/price-rows.ts).
  assert.match(readFileSync(new URL("../src/lib/price-rows.ts", import.meta.url), "utf8"), /cheapest: o\.in && i === 0 && !ebayWins && !amazonWins,/);
});
