import type { Metadata } from "next";
import { BoxingLanding } from "@/components/boxing/BoxingLanding";
import "@/components/boxing/boxing.css";
import { withLivePrices, type BoxingItem, type BoxingRegion } from "@/components/boxing/types";
import content from "@/content/boxing-day.json";
import { summariesFor } from "@/lib/data";
import type { Region } from "@/lib/regions";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Every country's Boxing Day prices on one address (owner, 2026-12-26), for a link that people in any country open. Each country's own
// /<region>/boxing-day keeps its place in search, so this one is not indexed. Kept by the CDN for a day (CDN_PAGES).
export const dynamic = "force-dynamic";

const TITLE = "Warhammer on Boxing Day 2026: the cheapest shop for each kit, against RRP";
const DESCRIPTION = "Ten Warhammer kits at their cheapest shop with stock in the UK, US, Canada, Australia and New Zealand, each beside the recommended retail price.";
const PICTURE = { url: `${SITE_URL}/bd26/link.jpg`, width: 1200, height: 630, alt: "Boxing Day: Warhammer prices against RRP, shop by shop" };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/boxing-day` },
  robots: { index: false, follow: true },
  openGraph: { type: "website", siteName: SITE_NAME, url: `${SITE_URL}/boxing-day`, title: TITLE, description: DESCRIPTION, images: [PICTURE] },
};

const path = (r: BoxingRegion) => r.toLowerCase() as Region;
const lowestToday = (id: string, r: BoxingRegion): number | null => {
  const best = summariesFor(path(r)).find((s) => s.product.id === id)?.best;
  return best ? best / 100 : null;
};

export default function Page() {
  return (
    <BoxingLanding
      game="Warhammer"
      rrpIs="the recommended retail price two or more shops in that country state for the kit"
      items={withLivePrices(content.items as unknown as BoxingItem[], lowestToday)}
      poster={content.poster}
      lights={content.lights as [string, string, string]}
      href={(i, r) => `/${path(r)}/p/${i.slug}`}
      more={(r) => ({ href: `/${path(r)}/boxing-day`, label: "See every kit at least 10% under RRP today" })}
    />
  );
}
