import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { RegionLine } from "./RegionLine";

/**
 * The one page header every inner page shares (2026-11-14, the home page's language carried inward): the trail, the h1, one line
 * that says what the page is, and an optional row of key facts or a toolbar. `ld` passes through to Breadcrumbs: a page that already
 * writes its own BreadcrumbList (or never had one) draws the trail without a second copy, so no page's JSON-LD changes.
 */
export function PageHead({
  crumbs,
  ld = false,
  title,
  lead,
  fan,
  children,
}: {
  crumbs?: Crumb[];
  ld?: boolean;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** Three of a list's own boxes (lib/list-fan.ts), fanned beside the words on a wide window. */
  fan?: { img: string; name: string }[];
  children?: React.ReactNode;
}) {
  return (
    <div className="ph">
      {crumbs && crumbs.length > 1 ? <Breadcrumbs items={crumbs} ld={ld} /> : null}
      {fan ? (
        <div className="list-head">
          <div className="list-words">
            <h1 className="ph-title">{title}</h1>
            {lead ? <div className="ph-lead">{lead}</div> : null}
          </div>
          {fan.length === 3 && (
            <div className="list-fan" aria-hidden="true">
              {fan.map((f) => (
                <div key={f.img}>
                  <img src={f.img} alt={f.name} loading="lazy" decoding="async" />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <h1 className="ph-title">{title}</h1>
          {lead ? <div className="ph-lead">{lead}</div> : null}
        </>
      )}
      <RegionLine />
      {children}
    </div>
  );
}
