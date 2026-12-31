import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HubPage } from "@/components/HubPage";
import { SYSTEMS, TYPES, TYPE_BY_SLUG } from "@/lib/catalog";
import { summariesFor } from "@/lib/data";
import { hubIndexable } from "@/lib/index-tiers";
import { regionOr404 } from "@/lib/page";
import { REGION_LIST } from "@/lib/regions";
import { ogFor, regionAlternates } from "@/lib/seo";
import { googleRobots, pathInGoogleCore } from "@/lib/google-core";

export const dynamic = "force-dynamic";

function load(params: { region: string; type: string }) {
  const r = regionOr404(params.region);
  const t = TYPE_BY_SLUG.get(params.type);
  if (!t) notFound();
  return { r, t, items: summariesFor(r.region).filter((x) => x.product.type === t.slug) };
}

export function generateMetadata({ params }: { params: { region: string; type: string } }): Metadata {
  const { r, t, items } = load(params);
  const title = `Warhammer ${t.name.toLowerCase()}: prices in ${r.inName}`;
  const description = `${items.length} ${t.name.toLowerCase()} compared across independent stores in ${r.inName}, each with its cheapest in-stock price.`;
  return {
    title: { absolute: title },
    description,
    alternates: regionAlternates(r.region, `/type/${t.slug}`, REGION_LIST.map((x) => x.region).filter((x) => hubIndexable(summariesFor(x).filter((y) => y.product.type === t.slug)))),
    ...(hubIndexable(items) ? googleRobots(pathInGoogleCore(`/${r.region}/type/${t.slug}`)) : { robots: { index: false, follow: true } }),
    openGraph: ogFor(`/${r.region}/type/${t.slug}`, title, description, `/${r.region}/type/${t.slug}/opengraph-image`),
  };
}

export default function TypePage({ params }: { params: { region: string; type: string } }) {
  const { r, t, items } = load(params);
  return (
    <HubPage
      r={r}
      path={`/${r.region}/type/${t.slug}`}
      title={`${t.name}: prices in ${r.inName}`}
      about={`Warhammer ${t.name.toLowerCase()}`}
      intro={`${items.length.toLocaleString("en")} compared in ${r.inName}, the most widely stocked first. Prices are the stores' own, in ${r.currency}.`}
      items={items}
      fixed={{ type: t.slug }}
      searchHref={`/${r.region}/search?type=${t.slug}`}
      more={[
        { title: "By game", chips: SYSTEMS.map((g) => ({ href: `/${r.region}/search?system=${g.slug}&type=${t.slug}`, label: g.name, n: items.filter((x) => x.product.system === g.slug).length })).filter((c) => c.n > 0) },
        { title: "Other kinds of product", here: { href: `/${r.region}/type/${t.slug}`, label: t.name, n: items.length }, chips: TYPES.filter((o) => o.slug !== t.slug && o.slug !== "miniatures").map((o) => ({ href: `/${r.region}/type/${o.slug}`, label: o.name })) },
      ]}
    />
  );
}
