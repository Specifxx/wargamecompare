import type { Metadata } from "next";
import { CompareLanding } from "@/components/CompareLanding";
import { COMPARE_PAGE_BY_SLUG, compareItems, compareMetadata, loadComparePage } from "@/lib/compare-pages";
import { hubIndexable } from "@/lib/index-tiers";
import { regionOr404 } from "@/lib/page";
import { REGION_LIST } from "@/lib/regions";
import { ogFor, regionAlternates } from "@/lib/seo";
import { googleRobots, pathInGoogleCore } from "@/lib/google-core";

export const dynamic = "force-dynamic";

const SLUG = "compare-warhammer-40000-prices";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  const r = regionOr404(params.region);
  const { title, description } = compareMetadata(SLUG, r.region);
  const regions = REGION_LIST.map((x) => x.region).filter((x) => hubIndexable(compareItems(COMPARE_PAGE_BY_SLUG[SLUG], x)));
  return {
    title: { absolute: title },
    description,
    alternates: regionAlternates(r.region, `/${SLUG}`, regions),
    ...(hubIndexable(compareItems(COMPARE_PAGE_BY_SLUG[SLUG], r.region)) ? googleRobots(pathInGoogleCore(`/${r.region}/${SLUG}`)) : { robots: { index: false, follow: true } }),
    openGraph: ogFor(`/${r.region}/${SLUG}`, title, description),
  };
}

export default function CompareWarhammer40000Prices({ params }: { params: { region: string } }) {
  const r = regionOr404(params.region);
  return <CompareLanding page={loadComparePage(SLUG, r.region)} />;
}
