import { MoreRow } from "@/components/MoreRow";
import Link from "@/components/Link";
import { TypeArt } from "./TypeArt";

export interface ListLink {
  href: string;
  label: string;
  n?: number;
}

const typeOfHref = (href: string) => href.match(/\/type\/([a-z-]+)$/)?.[1] ?? href.match(/[?&]type=([a-z-]+)/)?.[1] ?? null;

/** Kinds of product as pills, each with its drawing. */
export function TypePills({ title, links, here }: { title: string; links: ListLink[]; here?: ListLink }) {
  return (
    <MoreRow>
      <nav aria-label={title} className="deck-row">
        {here && (
          <Link href={here.href} aria-current="page" className="type-pill">
            <TypeArt type={typeOfHref(here.href) ?? "miniatures"} />
            {here.label} {here.n != null && <small>{here.n.toLocaleString("en")}</small>}
          </Link>
        )}
        {links.map((c) => (
          <Link key={c.href} href={c.href} className="type-pill">
            <TypeArt type={typeOfHref(c.href) ?? "miniatures"} />
            {c.label} {c.n != null && <small>{c.n.toLocaleString("en")}</small>}
          </Link>
        ))}
      </nav>
    </MoreRow>
  );
}

/** Armies or games: one quiet row of links, the rest behind "More", so the kits stay on the first screen. */
export function LinkRow({ title, label = title, links }: { title: string; label?: string; links: ListLink[] }) {
  return (
    <nav aria-label={title} className="link-row">
      <p aria-hidden="true">{label}</p>
      <MoreRow className="flex-1">
        <ul>
          {links.map((c) => (
            <li key={c.href}>
              <Link href={c.href}>
                {c.label}
                {c.n != null && <small> {c.n.toLocaleString("en")}</small>}
              </Link>
            </li>
          ))}
        </ul>
      </MoreRow>
    </nav>
  );
}

/** A hub's row: drawn pills when every link is a kind of product, else the quiet row. */
export function ListLinks({ title, links, here }: { title: string; links: ListLink[]; here?: ListLink }) {
  return links.every((c) => typeOfHref(c.href)) && new Set(links.map((c) => typeOfHref(c.href))).size > 1 ? <TypePills title={title} links={links} here={here} /> : <LinkRow title={title} links={links} />;
}
