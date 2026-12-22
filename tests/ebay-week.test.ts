import { test } from "node:test";
import assert from "node:assert/strict";
import { pacificDay, weekPassDue } from "../src/lib/import/ebay-week";

const at = (iso: string) => new Date(iso);
const lastWeek = { "2026-12-14": 0, "2026-12-15": 2410 };

test("the week's eBay pass runs on a Pacific Monday, however late GitHub starts it", () => {
  assert.equal(weekPassDue(at("2026-12-21T19:20:00Z"), lastWeek), true);
  // Monday 21 December's run: started at 01:30 UTC on Tuesday, reached the pass at 01:55, and skipped it.
  assert.equal(pacificDay(at("2026-12-22T01:55:00Z")), "2026-12-21");
  assert.equal(weekPassDue(at("2026-12-22T01:55:00Z"), lastWeek), true);
});

test("Tuesday makes up for a Monday that did not search, and never searches twice", () => {
  assert.equal(weekPassDue(at("2026-12-22T22:30:00Z"), lastWeek), true);
  assert.equal(weekPassDue(at("2026-12-22T22:30:00Z"), { ...lastWeek, "2026-12-21": 0 }), true, "a pass that made no call is no pass");
  assert.equal(weekPassDue(at("2026-12-22T22:30:00Z"), { ...lastWeek, "2026-12-21": 2400 }), false);
  assert.equal(weekPassDue(at("2026-12-21T23:00:00Z"), { ...lastWeek, "2026-12-21": 2400 }), false);
});

test("every other day the calls are TCG Prices'", () => {
  for (const day of ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]) assert.equal(weekPassDue(at(`${day}T20:00:00Z`), lastWeek), false, day);
  assert.equal(weekPassDue(at("2026-12-28T06:00:00Z"), lastWeek), false, "still Sunday in Pacific time");
  assert.equal(weekPassDue(at("2026-12-28T09:00:00Z"), undefined), true);
});
