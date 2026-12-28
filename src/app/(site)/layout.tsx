import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SoftDockAds } from "@/components/DockAds";
import { SoftInlineAds } from "@/components/InlineAds";
import { adTilesFor } from "@/lib/inline-tiles";
import { SoftSiteTakeover } from "@/components/SiteTakeover";
import { allTakeoverTiles } from "@/lib/takeover-tiles";
import type { AdTiles } from "@/lib/inline-ads";
import { REGIONS, type Region } from "@/lib/regions";
import { SoftSuggestedForYou, SoftTopAds } from "@/components/MoreAds";

// The pages with no region of their own (the landing page, About, the legal pages) get the whole navigation too (owner,
// 2026-10-28): the header and the phone menu (the sidebar went in the 2026-12-18 redesign), for the visitor's region (built for the US on the server
// and retargeted in the browser: Header.tsx).
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  // Every region's tiles, computed on the server; the visitor's region is picked in the browser (SoftRegion.tsx).
  const all = Object.fromEntries((Object.keys(REGIONS) as Region[]).map((r) => [r, adTilesFor(r)])) as Record<Region, AdTiles>;
  return (
    <>
      <Header region={null} />
      {/* The slim eBay row under the header and the "Suggested for you" panel (owner, 2026-12-28; components/MoreAds.tsx). */}
      <SoftTopAds all={all} />
      <div className="mx-auto flex w-full max-w-shell flex-1">
        <main id="main" className="min-w-0 flex-1">
          {children}
          <div className="page mt-12" data-ad-slot="">
            <SoftInlineAds all={all} />
          </div>
        </main>
      </div>
      <Footer region={null} />
      {/* The phone dock (the side rails are gone, owner 2026-11-13), in the visitor's region. */}
      <SoftDockAds all={all} />
      <SoftSuggestedForYou all={all} />
      {/* The takeover pop-up (owner, 2026-12-18), in the visitor's region (SiteTakeover.tsx). */}
      <SoftSiteTakeover all={allTakeoverTiles()} />
    </>
  );
}
