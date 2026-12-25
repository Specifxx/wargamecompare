"use client";

import { useSoftRegion } from "@/components/SoftRegion";
import { ToolPage } from "@/components/plans/ToolPage";
import type { ToolId, ToolView } from "@/lib/gold-tools";
import { REGIONS, type Market } from "@/lib/regions";

/** One tool for the visitor's own market: the page is one cached copy carrying every market's first rows, the browser picks. */
export function ToolSwitch({ id, markets }: { id: ToolId; markets: Partial<Record<Market, { preview: ToolView; through: string }>> }) {
  const r = REGIONS[useSoftRegion()];
  const mine = markets[r.market];
  return <ToolPage key={`${id}-${r.market}`} id={id} market={r.market} marketLabel={r.name} region={r.region} preview={mine?.preview ?? null} through={mine?.through ?? null} />;
}
