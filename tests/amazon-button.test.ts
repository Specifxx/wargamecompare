// Owner, 2026-12-02 (DexCompare mobile review, BUG-02): the Amazon row uses the same button as every other row —
// no amber button of its own (the .btn-amazon class stays defined for the eBay-free history, but no row uses it).
// The quick view carries a real "See full page" button.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

test(".btn-amazon is the store button look (.btn-soft), never amber (owner, 2026-12-05)", () => {
  assert.match(read("src/app/globals.css"), /\.btn-amazon \{\s*@apply btn-soft;/);
  assert.doesNotMatch(read("src/app/globals.css"), /bg-\[#(3665f3|F5A524)\]/);
});

test("the Amazon row's button (priced and search) uses .btn-soft like the other rows, and keeps rel and placement", () => {
  const src = read("src/components/PriceList.tsx");
  const i = src.indexOf("amazon.href} rel={REL_PAID}");
  assert.ok(i > 0);
  const tag = src.slice(i, i + 220);
  assert.match(tag, /btn-soft/);
  assert.match(tag, /placement=\{amazon\.placement\}/);
  assert.doesNotMatch(tag, /btn-amazon/);
  assert.doesNotMatch(tag, /btn-ad/);
});

test("the quick view has a prominent See full page button", () => {
  const src = read("src/components/QuickView.tsx");
  assert.match(src, /data-quickview-fullpage className="btn-primary[^"]*min-h-12[^"]*w-full/);
  assert.match(src, /See full page: price history and details/);
});
