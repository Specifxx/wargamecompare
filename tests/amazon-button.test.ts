// Owner, 2027-01-02: the Amazon row's button is green like eBay's (lib/buy-button.ts), never amber. The quick view carries a real
// "See full page" button.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

test("no amber Amazon button and no eBay-blue one", () => {
  assert.doesNotMatch(read("src/app/globals.css"), /\.btn-amazon|bg-\[#(3665f3|F5A524)\]/);
});

test("the Amazon row's button says View deal only beside Amazon's own price, and keeps rel and placement", () => {
  const src = read("src/components/PriceList.tsx");
  const i = src.indexOf("amazon.href} rel={REL_PAID}");
  assert.ok(i > 0);
  const tag = src.slice(i, i + 320);
  assert.match(tag, /buyButtonClass\("amazon"\)/);
  assert.match(tag, /amazon\.live \? DEAL_LABEL : checkButtonLabel\("amazon"\)/);
  assert.match(tag, /placement=\{amazon\.placement\}/);
});

test("the quick view has a prominent See full page button", () => {
  const src = read("src/components/QuickView.tsx");
  assert.match(src, /data-quickview-fullpage className="btn-primary[^"]*min-h-12[^"]*w-full/);
  assert.match(src, /See full page: price history and details/);
});
