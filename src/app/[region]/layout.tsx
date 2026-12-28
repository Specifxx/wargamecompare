import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HolidayStrip } from "@/components/HolidayStrip";
import { DockAds } from "@/components/DockAds";
import { InlineAds } from "@/components/InlineAds";
import { adTilesFor } from "@/lib/inline-tiles";
import { DealsPopup } from "@/components/DealsPopup";
import { dealPicksFor } from "@/lib/deal-picks";
import { isRegion } from "@/lib/regions";
import { SiteTakeover } from "@/components/SiteTakeover";
import { takeoverTilesFor } from "@/lib/takeover-tiles";
import { SuggestedForYou, TopAds } from "@/components/MoreAds";

export default function RegionLayout({ children, params }: { children: React.ReactNode; params: { region: string } }) {
  if (!isRegion(params.region)) notFound();
  const region = params.region;
  // The page's one ad block (owner, 2026-11-13) and the phone dock's tiles: popular kits and today's deals with a live eBay listing.
  const tiles = adTilesFor(region);
  return (
    <>
      <Header region={region} />
      <HolidayStrip region={region} />
      {/* The slim eBay row under the header and the "Suggested for you" panel (owner, 2026-12-28; components/MoreAds.tsx). */}
      <TopAds tiles={tiles} />
      {/* Top navigation only, no sidebar (redesign 2026-12-18, the Rift / Dex look): the header's menus and the phone menu carry
          every group the sidebar had. */}
      <div className="mx-auto flex w-full max-w-shell flex-1">
        <main id="main" className="min-w-0 flex-1">
          {children}
          <div className="page mt-12" data-ad-slot="">
            <InlineAds tiles={tiles} />
          </div>
        </main>
      </div>
      <Footer region={region} />
      {/* The phone dock (the side rails are gone, owner 2026-11-13): eBay tiles along the foot of a narrow screen, after a scroll. */}
      <DockAds tiles={tiles} />
      <SuggestedForYou tiles={tiles} />
      {/* Black Friday and after: real Amazon and eBay products in a corner card, once a visit (owner, 2026-11-28). */}
      <DealsPopup data={dealPicksFor(region)} dealsHref={`/${region}/deals`} />
      {/* The takeover pop-up (owner, 2026-12-18): sealed boxes on eBay, browser only, never Premium (SiteTakeover.tsx). */}
      <SiteTakeover region={region} tiles={takeoverTilesFor(region)} />
    </>
  );
}
