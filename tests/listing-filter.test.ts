import { test } from "node:test";
import assert from "node:assert/strict";
import { isCounterOnly, refuse } from "../src/lib/listing-filter";

const l = (title: string, vendor = "Games Workshop", productType = "", hasCode = true) => ({ title, vendor, productType, tags: [], hasCode });

test("new Games Workshop product passes", () => {
  assert.equal(refuse(l("Space Marines: Outrider Squad")), null);
  assert.equal(refuse(l("CATHAYAN SENTINEL", "GRAND CATHAY", "Warhammer - The Old World")), null);
  assert.equal(refuse(l("Aeldari: Warp Spiders (46-43)", "Warhammer 40K", "Miniature")), null);
});

test("second-hand, damaged and on-sprue listings are refused", () => {
  assert.equal(refuse(l("Space Marines - Terminator Squad (19021-V) - Used", "Used", "Miniatures Used")), "not-new");
  assert.equal(refuse(l("The Lord of the Rings Faramir *missing arm")), "not-new");
  assert.equal(refuse(l("Blades of Khorne Blood Warriors New on Sprue")), "not-new");
  assert.equal(refuse(l("High Elves 5th ed Mage damaged")), "not-new");
});

test("other brands and merchandise are refused", () => {
  assert.equal(refuse(l("Grass Plain: Terrain Marker for Warhammer 40,000 (Kraken Wargames)", "Entoyment Wargaming and Hobby Centre")), "not-gw");
  assert.equal(refuse(l("Warhammer Nurgling Mega Hoodie", "LPG DROPSHIP")), "merch");
  assert.equal(refuse(l("Warhammer 40000: The Horus Heresy Traitor Legion Desk Mat", "Let's Play Games")), "merch");
  assert.equal(refuse(l("Warhammer Collectibles: 1/18 Scale Adeptus Custodes Solar Watch", "Joy Toys")), "merch");
  assert.equal(refuse(l("Donphan [CRI - 045/086]", "ME04: Chaos Rising", "Pokemon Singles", false)), "not-gw");
});

test("a store-made bundle without a product code is refused", () => {
  assert.equal(refuse(l("Tone Pro: Scinari Blue paint bundle", "Games Workshop", "", false)), "store-bundle");
});

test("a code-less title from the store's own GW collection counts as Games Workshop, other brands never", () => {
  const base = { vendor: "Entoyment", productType: "", tags: [], hasCode: false };
  assert.equal(refuse({ ...base, title: "Goliath Gang" }), "not-gw");
  assert.equal(refuse({ ...base, title: "Goliath Gang", gwCollection: true }), null);
  assert.equal(refuse({ ...base, title: "Goliath Gang - painted", gwCollection: true }), "not-new");
});

test("Magic cards from Warhammer collections are never Games Workshop product", () => {
  const card = { productType: "", tags: [], hasCode: false, gwCollection: true };
  assert.equal(refuse({ ...card, vendor: "Magic: The Gathering", title: "Celestine, the Living Saint (10) [Warhammer 40,000 Commander] Non Foil / Near Mint" }), "not-gw");
  assert.equal(refuse({ ...card, vendor: "Games Workshop", title: "The Swarmlord - Surge Foil [40K-4] SP / Foil" }), "not-gw");
  assert.equal(refuse({ ...card, vendor: "Games Workshop", title: "Lord Commander Solar (Horus Heresy)" }), null);
});

test("other languages' editions are refused; GW's multilingual paint sets are not", () => {
  const b = { vendor: "Games Workshop", productType: "", tags: [], hasCode: true };
  assert.equal(refuse({ ...b, title: "Codex: Space Marines (FR)" }), "foreign");
  assert.equal(refuse({ ...b, title: "Codex: Space Marines 5e Édition (FR) (Usagé)" }), "foreign");
  assert.equal(refuse({ ...b, title: "Kill Team: Starter Set (German)" }), "foreign");
  assert.equal(refuse({ ...b, title: "40k Paints + Tools Eng/Spa/Port/Latv/Rom" }), null);
  assert.equal(refuse({ ...b, title: "Codex: Space Marines" }), null);
});

test("audiobooks, audio dramas and e-books are not the printed book (visitor feedback, 2026-10-31)", () => {
  assert.equal(refuse(l("Blackstone Fortress Augur of Despair (CD) (Audio Book)", "Black Library")), "digital");
  assert.equal(refuse(l("Warhammer 40k Ragnar Blackmane, Saga of the Beast (Audio Book)", "Black Library")), "digital");
  assert.equal(refuse(l("Black Library: The Horus Heresy - Garro: Weapon of Fate (Audio Drama)", "Black Library")), "digital");
  assert.equal(refuse(l("Eisenhorn: Xenos (eBook)", "Black Library")), "digital");
  assert.equal(refuse(l("Eisenhorn: Xenos (Paperback)", "Black Library")), null);
  assert.equal(refuse(l("Codex: Space Marines (HB)")), null);
});

test("a listing the shop hands over its counter only is not one a visitor can order (22 December 2026)", () => {
  for (const title of [
    "Warhammer 40,000: Chaos Knights Battleforce: Helhunt Lance - Local Pick Up Only",
    "Space Marines Battleforce: Indomitus Task Force | Warhammer 40,000 *Pick Up Only*",
    "Citadel Spray Paint | Runelord Brass 400ml (Pick-up Only)",
    "[In Store Pickup Only] Citadel Spray Retributor Armour",
    "Citadel Spray Paint: Chaos Black **Local Pick-Up and Purchase Only**",
    "Space Marines: Vanguard Assault Battle Group (COLLECTION ONLY)",
    "Citadel Tools: Super Fine Detail Cutters (NO POST ITEM)",
  ]) assert.ok(isCounterOnly(title), title);
  for (const title of ["Warhammer 40,000: Starter Set", "Citadel Paint Rack - in store and online", "Warhammer Colour: Chaos Black Spray (pickup available)", "Black Library: The Collection"])
    assert.ok(!isCounterOnly(title), title);
});
