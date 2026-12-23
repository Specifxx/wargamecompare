import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// The header's search on a phone (23 Dec 2026): beside the logo, the market, Sign in and the menu the field had 60px for the words, so
// "space marines combat" read "ombat".
const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), "utf8");
const css = read("app/globals.css").replace(/\s+/g, " ");

test("while the header's search is typed in, a phone or a tablet shows nothing else in its row", () => {
  assert.ok(css.includes("@media (max-width: 1023.98px) { .page:has(.hdr-search input:focus) > :not(.hdr-search) { display: none; } }"));
  // The rule holds only while the search box sits directly in the header's .page row.
  const header = read("components/Header.tsx");
  const row = header.slice(header.indexOf("<header"));
  assert.match(row, /^<header[^>]*>\s*<div className="page flex [^"]*">/);
  assert.match(row, /\n {8}<div className="hdr-search /);
});

test("the ring is drawn once, round the whole pill", () => {
  assert.match(read("components/SearchBox.tsx"), /rounded-full border border-line bg-surface transition-shadow focus-within:border-brand focus-within:ring-4/);
  assert.ok(css.includes('form[role="search"].rounded-full input[type="search"]:focus-visible { outline: none !important; }'));
});

// At 344px the search lay over the country button, and at 640px it was a 35px box.
test("at rest every item keeps its own room, on the narrowest phone and on a tablet", () => {
  const header = read("components/Header.tsx");
  assert.match(header, /className="page flex h-full items-center gap-2 max-\[379px\]:gap-1 max-\[379px\]:px-2 /);
  assert.match(header, /<Logo wordmark="hidden md:inline" \/>/);
});
