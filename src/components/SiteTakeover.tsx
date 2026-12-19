"use client";
// The takeover pop-up (owner, 2026-12-18: "why dont i see pop ups on this site? … make it target the more popular sealed
// products"). The family's takeover (lib/takeover-kit.ts has the rules, the same file on every site that runs it), on this site's
// one programme: eBay (Games Workshop has no TCGplayer; never Amazon in a pop-up). An explicit override of the family's no-pop-up
// line, on the owner's word, like the sisters' takeovers of 16 Dec.
//   • Tiles: lib/takeover-tiles.ts, computed on the server for each region: sealed boxes only (battleforces, army sets, bundles and
//     starter sets first, then Combat Patrols), most wanted first, each with its live eBay listing, tagged takeover-ebay
//     (EPN customid wgc-<region>-takeover-ebay). Fewer than four: nothing ("empty").
//   • Never for Premium members (NoPopupsForPremium, owner 2026-12-13).
import { NoPopupsForPremium } from "./premium/NoPopupsForPremium";
import { TakeoverKit, type KitConfig } from "./TakeoverKit";
import { useSoftRegion } from "./SoftRegion";
import { trackPremium } from "@/lib/premium-member";
import { ebaySearchUrl } from "@/lib/affiliate";
import { SITE_NAME } from "@/lib/site";
import type { Region } from "@/lib/regions";
import type { TakeoverTile } from "@/lib/takeover-tiles";

/** The kill switch for this site. */
// Off since 19 Dec 2026 (owner: "Tone it down"; the pop-up retention read found weak tile clicks here). Kit k3.
export const SITE_TAKEOVER_ON = false;

function Takeover({ region, tiles }: { region: Region; tiles: TakeoverTile[] }) {
  const cfg: KitConfig = {
    on: SITE_TAKEOVER_ON,
    quiet: false,
    stores: ["ebay"],
    holdout: 0,
    siteName: SITE_NAME,
    what: "Warhammer boxes",
    allHref: () => ebaySearchUrl("Warhammer battleforce", region, "takeover-ebay-all"),
    premium: { href: "/premium", onClick: () => trackPremium("premium_cta", { surface: "popup-upsell" }) },
  };
  return <TakeoverKit cfg={cfg} load={() => Promise.resolve(tiles)} />;
}

/** A region page: that region's tiles. */
export function SiteTakeover({ region, tiles }: { region: Region; tiles: TakeoverTile[] }) {
  return (
    <NoPopupsForPremium>
      <Takeover region={region} tiles={tiles} />
    </NoPopupsForPremium>
  );
}

/** A page with no region (the landing page, About…): every region's tiles, the visitor's picked in the browser. */
export function SoftSiteTakeover({ all }: { all: Record<Region, TakeoverTile[]> }) {
  const region = useSoftRegion();
  return (
    <NoPopupsForPremium>
      <Takeover region={region} tiles={all[region] ?? []} />
    </NoPopupsForPremium>
  );
}
