import { historyFor, product } from "@/lib/data";
import { isRegion } from "@/lib/regions";

// A kit's full price history in one region: asked for by a Premium member's browser when it opens 30D, 3M or All
// (components/HistoryRanges.tsx). The page and the quick view carry the last 7 days only. The stores' own prices, never eBay's or
// Amazon's. Kept by the CDN for a day, like the quick view's data.
export const dynamic = "force-dynamic";

export function GET(_req: Request, { params }: { params: { region: string; slug: string } }) {
  const p = isRegion(params.region) ? product(params.slug) : null;
  if (!p || !isRegion(params.region)) return new Response("Not found", { status: 404 });
  return new Response(JSON.stringify({ history: historyFor(p.id, params.region) }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "x-robots-tag": "noindex",
      "cache-control": "public, max-age=3600",
      "vercel-cdn-cache-control": "public, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
