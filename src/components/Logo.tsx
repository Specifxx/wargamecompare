import { Pumpkin } from "./Pumpkin";
import { MARK_FACES, MARK_OUTLINE, MARK_PIPS, MARK_VIEWBOX } from "@/lib/logo-mark";

// The WargameCompare mark (redesign 2026-12-18): a battle-red die seen from a corner (lib/logo-mark.ts has the shapes and why).
// Deliberately nothing that resembles any Games Workshop mark or artwork; the name is plain text, and never contains their
// trademarks. xmas-cap: the Santa hat until 27 December (globals.css).
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span className="relative inline-flex shrink-0 xmas-cap">
      <svg viewBox={MARK_VIEWBOX} aria-hidden="true" className={`shrink-0 text-brand ${className}`}>
        <path d={MARK_OUTLINE} fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d={MARK_FACES.top} fill="#fff" fillOpacity=".22" />
        <path d={MARK_FACES.right} fill="#000" fillOpacity=".28" />
        {MARK_PIPS.map(([cx, cy, rx, ry]) => (
          <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />
        ))}
      </svg>
    </span>
  );
}

/**
 * The mark and the wordmark. `wordmark` sets when the word shows: the header passes "hidden sm:inline", so a phone's one row keeps
 * its width for the search box (the mark alone is the home link there, named by the link's aria-label).
 */
export function Logo({ wordmark = "" }: { wordmark?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className="h-9 w-9" />
      <span className={`font-display text-[20px] font-black tracking-tight ${wordmark}`}>
        Wargame<span className="text-brand">Compare</span>
      </span>
      <Pumpkin />
    </span>
  );
}
