"use client";

import Link from "@/components/Link";
import { useEffect } from "react";
import { WaysIn } from "./home/Hero";
import { Icon, type IconName } from "./Icon";
import { useSoftRegion } from "./SoftRegion";
import { RegionChips } from "./RegionChips";

const SHORTCUTS: { path: string; label: string; icon: IconName }[] = [
  { path: "/deals", label: "Today's deals", icon: "tag" },
  { path: "/type/combat-patrols", label: "Combat Patrols", icon: "box" },
  { path: "/game/kill-team", label: "Kill Team", icon: "star" },
  { path: "/type/paints", label: "Paints", icon: "brush" },
  { path: "/game/age-of-sigmar", label: "Age of Sigmar", icon: "shield" },
  { path: "/type/books", label: "Codexes", icon: "book" },
];

/**
 * The landing hero's search and country row, and its shortcuts (RegionWays), in the visitor's country (owner, 2026-10-28: no "Continue to <region>"
 * step before any navigation; the most-used pages straight from the first screen). The country comes from the browser (SoftRegion);
 * nothing redirects. The search is a plain GET form, so it works without script; the links move to the picked country in place.
 */
export function RegionSuggest() {
  const region = useSoftRegion();
  useEffect(() => {
    document.getElementById("landing-search")?.setAttribute("action", `/${region}/search`);
  }, [region]);
  return (
    <div className="hero-search">
      <form
        id="landing-search"
        action={`/${region}/search`}
        method="get"
        role="search"
        className="flex items-center gap-2 rounded-full border border-line bg-surface p-1.5 pl-4 shadow-card focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15"
      >
        <Icon name="search" size={18} className="text-faint" />
        <label htmlFor="landing-q" className="sr-only">
          Search
        </label>
        <input id="landing-q" name="q" type="search" placeholder="Combat Patrol, Intercessors, Contrast paint…" className="min-w-0 flex-1 bg-transparent py-1.5 text-base outline-none placeholder:text-faint sm:text-sm" />
        <button type="submit" className="btn-primary min-h-11 px-4">
          Search
        </button>
      </form>
      {/* The region row, on phones too (owner, 2027-01-01): one line under the search, globals.css `region-strip`. */}
      <div className="region-strip">
        <RegionChips className="hero-markets" />
      </div>
    </div>
  );
}

/** The landing hero's ways in, in the visitor's country. */
export function RegionWays() {
  const region = useSoftRegion();
  return <WaysIn label="Popular pages" links={SHORTCUTS.map(({ path, ...l }) => ({ ...l, href: `/${region}${path}` }))} />;
}
