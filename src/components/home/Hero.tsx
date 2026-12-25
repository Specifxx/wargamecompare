import type { CSSProperties, ReactNode } from "react";
import Link from "@/components/Link";
import { Icon, type IconName } from "@/components/Icon";
import type { Summary } from "@/lib/data";
import { thumb } from "@/lib/images";
import { formatPrice, type Region } from "@/lib/regions";

// The home page's hero: ONE FULL SCREEN (owner, 2026-12-25: "just one massive screen, and it filled up the entire screen";
// DECISIONS.md). The words and the search on a lit stage over a tabletop of hexes, `hand` (real kits, HeroHand) under them, `ways` as a
// glass bar over its foot. Server components; the light and the motion are globals.css `show:start`.
export function Hero({ children, hand, ways }: { children: ReactNode; hand?: ReactNode; ways?: ReactNode }) {
  return (
    <section className="hero hero-full">
      <div className="show-stage" aria-hidden="true">
        <div className="show-beam" />
        <div className="show-table" />
      </div>
      <div className="hero-in page">{children}</div>
      {hand}
      {ways}
    </section>
  );
}

/** Today's best-saving kits, fanned in 3D on lit cards: each a plain link to its product page, with the quick view's data attributes. */
export function HeroHand({ items, region, eager = true }: { items: Summary[]; region: Region; eager?: boolean }) {
  const shown = items.slice(0, items.length % 2 ? items.length : items.length - 1);
  if (shown.length < 3) return null;
  const mid = (shown.length - 1) / 2;
  return (
    <ul role="list" className="show-hand" aria-label="Top savings today">
      {shown.map((s, n) => {
        const p = s.product;
        const src = thumb(p.image, 400) ?? undefined;
        return (
          <li key={p.id} style={{ "--i": n - mid, "--a": Math.abs(n - mid) } as CSSProperties}>
            <Link href={`/${region}/p/${p.id}`} prefetch={false} data-qv={p.id} data-qv-region={region} data-qv-name={p.name} data-qv-img={src} className="show-card">
              {src && <img src={src} alt={p.name} width={400} height={400} loading={eager ? "eager" : "lazy"} decoding="async" />}
              <span className="show-name">{p.name}</span>
              <span className="show-price">{formatPrice(s.best!, region)}</span>
              {s.off != null && s.off >= 0.05 && <span className="show-save">Save {Math.round(s.off * 100)}%</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export interface Way {
  href: string;
  label: string;
  icon: IconName;
}

/** The ways in: the six pages most visitors want next, as one glass bar over the foot of the hand. Plain links. */
export function WaysIn({ links, label }: { links: Way[]; label: string }) {
  return (
    <nav aria-label={label} className="ways">
      {links.map((l) => (
        <Link key={l.href} href={l.href} prefetch={false} className="way">
          <span className="way-icon">
            <Icon name={l.icon} size={20} />
          </span>
          <span className="min-w-0">{l.label}</span>
        </Link>
      ))}
    </nav>
  );
}
