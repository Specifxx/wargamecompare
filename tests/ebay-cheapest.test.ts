// Owner, 2026-11-18: the eBay row may carry the big BEST PRICE badge (new listing, genuinely under the cheapest store,
// not more than 25% under). Owner, 2026-12-02 (DexCompare mobile review, BUG-02): that cheapest row leads the list,
// and the cheaper of eBay and Amazon wins the one badge. Source guard.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ebayFreshForBest } from "../src/lib/price-rows";

test("the eBay row is cheapest only when its delivered price is under the cheapest store and not a wrong product", () => {
  const s = readFileSync(new URL("../src/lib/price-rows.ts", import.meta.url), "utf8");
  assert.match(s, /export const EBAY_MAX_UNDER_STORES = 0\.75;/);
  assert.match(s, /total < best\.p && total >= best\.p \* EBAY_MAX_UNDER_STORES/);
  assert.match(s, /cheapest: o\.in && i === 0 && !ebayWins && !amazonWins,/, "one cheapest badge only");
  assert.match(s, /cheapest: ebayWins,/);
  assert.match(s, /cheapest: amazonWins,/);
  assert.match(readFileSync(new URL("../src/components/PriceList.tsx", import.meta.url), "utf8"), /\{ebay\.cheapest && <span className=\{BEST_BADGE\}>★ Best price<\/span>\}/);
});

test("an eBay price read more than three days ago is never the best price", () => {
  const now = Date.parse("2026-12-22T12:00:00Z");
  assert.ok(ebayFreshForBest("2026-12-20T12:00:00Z", now));
  assert.ok(!ebayFreshForBest("2026-12-15T15:06:18Z", now));
  assert.ok(!ebayFreshForBest("", now));
  assert.match(readFileSync(new URL("../src/lib/price-rows.ts", import.meta.url), "utf8"), /ebayCheapest = !!\(ebay && ebayFreshForBest\(ebay\.at\) && best/);
});
