import { test } from "node:test";
import assert from "node:assert/strict";
import { baseOf, listFor, sameProduct } from "../src/lib/nearest-page";
import { regionSwitchHref } from "../src/components/RegionSwitcher";
import type { Product } from "../src/lib/types";

// Addresses people, Bing and AI assistants opened on 21 and 22 December 2026 that were 404s, and the catalogue's own names that day.
const P = (id: string, name: string, system: string | null = null): Product => ({ id, name, system, faction: null, type: "miniatures", ean: null, codes: [], code: null, image: null, firstSeen: "2026-11-01" });
const CATALOGUE = [
  P("combat-patrol-astra-militarum-75-3", "Combat Patrol: Astra Militarum", "warhammer-40k"),
  P("blood-angels-combat-patrol-41-411", "Blood Angels: Combat Patrol 41-411", "warhammer-40k"),
  P("combat-patrol-blood-angels-41-25", "Combat Patrol: Blood Angels", "warhammer-40k"),
  P("arkanaut-admiral-5284", "Arkanaut Admiral", "age-of-sigmar"),
  P("citadel-skulls", "Citadel Skulls", "citadel"),
  P("warhammer-40k-ultimate-starter-set-10th-edition-40-5", "Warhammer 40,000 Starter Set", "warhammer-40k"),
  P("warhammer-age-of-sigmar-harbinger-starter-set", "Age Of Sigmar: Starter Set", "age-of-sigmar"),
  P("orc-and-goblin-tribes-black-orc-mob", "Orc & Goblin Tribes: Black Orc Mob", "old-world"),
  P("orc-and-goblin-tribes-goblin-mob-3702", "Orc & Goblin Tribes: Goblin Mob", "old-world"),
  P("throne-questoris-hardcover", "Throne Questoris (Hardback)", "black-library"),
  P("kill-team-annual-2022", "Kill Team Annual 2022", "kill-team"),
  P("water-pot-a", "Warhammer Water Pot", null),
  P("water-pot-b", "Warhammer Water Pot", "citadel"),
];
const same = (id: string, here: Record<string, number> = {}) => sameProduct(id, CATALOGUE, (x) => here[x] ?? 0)?.id ?? null;

test("an old address leads to the same box under its address today", () => {
  assert.equal(same("combat-patrol-astra-militarum-3316"), "combat-patrol-astra-militarum-75-3");
  assert.equal(same("arkanaut-admiral"), "arkanaut-admiral-5284");
  assert.equal(same("citadel-skulls-3223"), "citadel-skulls");
  assert.equal(same("throne-questoris-hardback"), "throne-questoris-hardcover");
});

test("of several, the closest wording first, then the one shops here list", () => {
  assert.equal(same("combat-patrol-blood-angels-3189", { "blood-angels-combat-patrol-41-411": 9 }), "combat-patrol-blood-angels-41-25");
  // "Black" is a word the title rules drop ("Black Library"): the wording still tells the two mobs apart.
  assert.equal(same("orc-and-goblin-tribes-goblin-mob", { "orc-and-goblin-tribes-black-orc-mob": 9 }), "orc-and-goblin-tribes-goblin-mob-3702");
  assert.equal(same("warhammer-water-pot", { "water-pot-b": 4 }), "water-pot-b");
});

test("never another game's box, another year's book, or a guess", () => {
  assert.equal(same("warhammer-40-000-starter-set", { "warhammer-age-of-sigmar-harbinger-starter-set": 9 }), "warhammer-40k-ultimate-starter-set-10th-edition-40-5");
  assert.equal(sameProduct("warhammer-40-000-starter-set", [CATALOGUE[6]], () => 1), null);
  assert.equal(same("kill-team-annual-2023"), null);
  assert.equal(same("combat-patrol-necrons"), null);
  assert.equal(baseOf("kill-team-annual-2023"), "kill-team-annual-2023");
  assert.equal(baseOf("spearhead-soulblight-gravelords-70-16"), "spearhead-soulblight-gravelords");
  assert.equal(baseOf("citadel-skulls-55021"), "citadel-skulls");
});

test("a box we no longer list leads to its faction, its game or its kind", () => {
  assert.equal(listFor("death-guard-lord-of-contagion-w-blightlord-terminators"), "/faction/death-guard");
  assert.equal(listFor("vanguard-lumineth-realm-lords"), "/faction/lumineth-realm-lords");
  assert.equal(listFor("kill-team-chalnath-book"), "/game/kill-team");
  assert.equal(listFor("necromunda-orlock-ash-wastes-gang-dice-set"), "/game/necromunda");
  assert.equal(listFor("spearhead-grundstok-trailblazers"), "/type/combat-patrols");
  assert.equal(listFor("citadel-stc-small-layer-brush"), "/type/tools");
  // A paint that borrows an army's name is a paint.
  assert.equal(listFor("layer-troll-slayer-orange"), "/type/paints");
  assert.equal(listFor("contrast-dark-angels-green"), "/type/paints");
});

test("an address that names nothing we know is still a 404", () => {
  for (const id of ["locus", "white-dwarf-507", "x", "this-page-does-not-exist"]) {
    assert.equal(same(id), null, id);
    assert.equal(listFor(id), null, id);
  }
});

test("switching country on a shop's page goes to the other country's shops", () => {
  assert.equal(regionSwitchHref("/au/stores/nerdzoic", "us", "au"), "/us/stores");
  assert.equal(regionSwitchHref("/au/stores/nerdzoic", "au", "au"), "/au/stores/nerdzoic");
  assert.equal(regionSwitchHref("/au/p/combat-patrol-necrons", "us", "au"), "/us/p/combat-patrol-necrons");
  assert.equal(regionSwitchHref("/about", "us", null), "/us");
});
