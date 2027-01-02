// Owner, 2027-01-02: an Amazon row always, a price only when Amazon gives one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the Amazon row is always there (owner, 2027-01-02), its number only with a live price", () => {
  const src = readFileSync(new URL("../src/lib/price-rows.ts", import.meta.url), "utf8");
  assert.match(src, /const amazon = liveHref \|\| amazonSearchUrl\(/);
  assert.match(src, /live: live && liveHref \? /, "no number without Amazon's own live price");
});
