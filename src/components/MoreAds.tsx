"use client";
// The two loud ads of this site (owner, 2026-12-28: "For our non-TCG websites ... go much, much harder on all of the ads"): the top shelf
// under the header and the "Suggested for you" panel. The rules are lib/suggest-panel.ts, the same on every site that is not about
// trading cards; this file only brings the region's live eBay listings (lib/inline-tiles.ts, passed by the layouts). eBay only, never Amazon in a pop-up or a strip. The panel is never for Premium
// members (owner, 2026-12-13).
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { REL_PAID, type Placement } from "@/lib/affiliate";
import type { AdTiles } from "@/lib/inline-ads";
import { formatPrice, type Region } from "@/lib/regions";
import { retag, suggestOrder, type AdItem } from "@/lib/suggest-panel";
import { track } from "@/lib/track";
import { NoPopupsForPremium } from "./premium/NoPopupsForPremium";
import { OutboundLink } from "./OutboundLink";
import { useSoftRegion } from "./SoftRegion";
import { SuggestPanel, useSuggest, type RenderLink } from "./SuggestPanel";
import { TopShelf } from "./TopShelf";

export const TOP_SHELF_ON: boolean = true;
export const SUGGEST_ON: boolean = true;

/** Popular kits and today's deals taking turns, no kit twice, tagged for one placement. Pure. */
export function adItems(d: Pick<AdTiles, "left" | "right" | "region">, tag: string): AdItem[] {
  const out: AdItem[] = [];
  const have = new Set<string>();
  const money: Region = d.region === "nz" ? "au" : d.region;
  for (let i = 0; i < Math.max(d.left.length, d.right.length); i++) {
    for (const t of [d.left[i], d.right[i]]) {
      if (!t || have.has(t.id)) continue;
      have.add(t.id);
      out.push({ key: t.id, href: retag(t.href, "inline-ebay(?:-deals)?", tag), image: t.image ?? null, name: t.name, price: t.price != null ? formatPrice(t.price, money) : null });
    }
  }
  return out;
}

const link = (placement: Placement, label: string): RenderLink => {
  const draw: RenderLink = (t, _i, className, children) => (
    <OutboundLink href={t.href} rel={REL_PAID} retailer={label} placement={placement} className={className}>
      {children}
    </OutboundLink>
  );
  return draw;
};

export function TopAds({ tiles }: { tiles: AdTiles }) {
  const path = usePathname() || "/";
  const items = useMemo(() => adItems(tiles, "top-ebay"), [tiles]);
  if (!TOP_SHELF_ON) return null;
  return <TopShelf path={path} items={items} label={tiles.label} maxWidth={1480} renderLink={link("top-ebay", tiles.label)} />;
}

function Suggested({ tiles }: { tiles: AdTiles }) {
  const path = usePathname() || "/";
  const s = useSuggest(path);
  const items = useMemo(() => adItems(tiles, "suggest-ebay"), [tiles]);
  if (!s) return null;
  return (
    <SuggestPanel
      key={path}
      site="wargame"
      path={path}
      view={s.view}
      load={() => Promise.resolve(suggestOrder(items, s.seen, path))}
      renderLink={link("suggest-ebay", tiles.label)}
      onEvent={(k, v) => track("suggest", { k, v })}
    />
  );
}

export function SuggestedForYou({ tiles }: { tiles: AdTiles }) {
  if (!SUGGEST_ON) return null;
  return (
    <NoPopupsForPremium>
      <Suggested tiles={tiles} />
    </NoPopupsForPremium>
  );
}

/** The same two on the pages with no region of their own, in the visitor's suggested or picked region. */
export function SoftTopAds({ all }: { all: Record<Region, AdTiles> }) {
  return <TopAds tiles={all[useSoftRegion()]} />;
}
export function SoftSuggestedForYou({ all }: { all: Record<Region, AdTiles> }) {
  return <SuggestedForYou tiles={all[useSoftRegion()]} />;
}
