import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HubPage } from "@/components/HubPage";
import { FACTIONS, SYSTEMS, SYSTEM_BY_SLUG, TYPES } from "@/lib/catalog";
import { summariesFor } from "@/lib/data";
import { hubIndexable } from "@/lib/index-tiers";
import { regionOr404 } from "@/lib/page";
import { REGION_LIST } from "@/lib/regions";
import { ogFor, regionAlternates } from "@/lib/seo";
import { googleRobots, pathInGoogleCore } from "@/lib/google-core";

export const dynamic = "force-dynamic";

function load(params: { region: string; system: string }) {
  const r = regionOr404(params.region);
  const s = SYSTEM_BY_SLUG.get(params.system);
  if (!s) notFound();
  return { r, s, items: summariesFor(r.region).filter((x) => x.product.system === s.slug) };
}

export function generateMetadata({ params }: { params: { region: string; system: string } }): Metadata {
  const { r, s, items } = load(params);
  const title = `${s.name} prices in ${r.inName}: compare stores`;
  const description = `${items.length} ${s.name} products compared across independent stores in ${r.inName}, each with its cheapest in-stock price and the saving on RRP.`;
  return {
    title: { absolute: title },
    description,
    alternates: regionAlternates(r.region, `/game/${s.slug}`, REGION_LIST.map((x) => x.region).filter((x) => hubIndexable(summariesFor(x).filter((y) => y.product.system === s.slug)))),
    ...(hubIndexable(items) ? googleRobots(pathInGoogleCore(`/${r.region}/game/${s.slug}`)) : { robots: { index: false, follow: true } }),
    openGraph: ogFor(`/${r.region}/game/${s.slug}`, title, description, `/${r.region}/game/${s.slug}/opengraph-image`),
  };
}

export default function GamePage({ params }: { params: { region: string; system: string } }) {
  const { r, s, items } = load(params);
  const chips = [
    ...FACTIONS.filter((f) => f.system === s.slug || (s.slug === "kill-team" && f.system === "warhammer-40k"))
      .map((f) => ({ href: `/${r.region}/faction/${f.slug}`, label: f.name, n: items.filter((x) => x.product.faction === f.slug).length }))
      .filter((c) => c.n > 0),
    ...(s.slug === "citadel" ? TYPES.filter((t) => ["paints", "paint-sets", "tools"].includes(t.slug)).map((t) => ({ href: `/${r.region}/type/${t.slug}`, label: t.name, n: items.filter((x) => x.product.type === t.slug).length })) : []),
  ];
  return (
    <HubPage
      r={r}
      path={`/${r.region}/game/${s.slug}`}
      title={`${s.name} prices in ${r.inName}`}
      about={s.name}
      intro={`Every ${s.name} product the stores we compare list in ${r.inName}, matched by box code and sorted by how many stores stock it. Prices are the stores' own, in ${r.currency}.`}
      items={items}
      searchHref={`/${r.region}/search?system=${s.slug}`}
      fixed={{ system: s.slug }}
      chips={chips}
      chipsTitle={s.slug === "citadel" ? "By kind of paint and tool" : "Armies"}
      more={[
        { title: "By kind of kit", chips: TYPES.map((t) => ({ href: `/${r.region}/search?system=${s.slug}&type=${t.slug}`, label: t.name, n: items.filter((x) => x.product.type === t.slug).length })).filter((c) => c.n > 0) },
        { title: "Other games", after: true, chips: SYSTEMS.filter((o) => o.slug !== s.slug).map((o) => ({ href: `/${r.region}/game/${o.slug}`, label: o.name, n: summariesFor(r.region).filter((x) => x.product.system === o.slug).length })).filter((c) => c.n > 0) },
      ]}
    />
  );
}
