import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { markSvg } from "../src/lib/logo-mark";

test("logo: app/icon.svg is the die mark from lib/logo-mark.ts", () => {
  assert.equal(readFileSync("src/app/icon.svg", "utf8"), markSvg());
});
