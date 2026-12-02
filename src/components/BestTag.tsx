"use client";
// The small, neutral "Best price" tag on a plain (non-affiliate) cheapest row (owner, 2026-11-18), with an optional "i" hint: the
// title and aria-label carry the text for a pointer and a screen reader; a tap flips data-hint-open on the row, which shows the
// row's muted `.or-hint` line (the tag's own line is clipped on a phone, so the text sits on the row's last line).
// `big` (DexCompare mobile review, BUG-02, 2026-12-02): the cheapest row gets a big BEST PRICE badge instead of the small tag,
// so the cheapest price is unmissable on a phone; the "i" hint stays.
import { BEST_PRICE_TAG } from "@/lib/best-tag";

export function BestTag({ hint, big = false }: { hint?: string | null; big?: boolean }) {
  return (
    <>
      {big ? (
        <span className="or-best" data-best-tag="">
          ★ Best price
        </span>
      ) : (
        <span className="chip shrink-0 px-2 py-0 text-xs font-semibold uppercase tracking-wide" data-best-tag="">
          {BEST_PRICE_TAG}
        </span>
      )}
      {hint && (
        <button
          type="button"
          title={hint}
          aria-label={hint}
          aria-expanded={false}
          onClick={(e) => {
            const li = e.currentTarget.closest("li");
            if (!li) return;
            const open = li.toggleAttribute("data-hint-open");
            e.currentTarget.setAttribute("aria-expanded", String(open));
          }}
          className="inline-flex h-6 min-h-6 w-6 min-w-6 shrink-0 items-center justify-center rounded-full border border-line text-xs font-semibold leading-none text-muted hover:border-ink/30"
        >
          i
        </button>
      )}
    </>
  );
}
