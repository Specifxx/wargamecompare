// The WargameCompare mark (redesign 2026-12-18; owner: "the logo is ass"): a battle-red six-sided die seen from a corner, the
// tabletop's dice and its hex grid in one shape (the die's outline is the old hex mark's). Generic dice: nothing that resembles any
// Games Workshop mark or artwork. One set of shapes for the header (components/Logo.tsx), the share images and app/icon.svg.
export const MARK_VIEWBOX = "0 0 64 64";
export const MARK_RED = "#b22026";
/** The three faces: top (lit), left (the brand), right (in shade). */
export const MARK_FACES = {
  top: "M32 6 54.5 19 32 32 9.5 19z",
  left: "M9.5 19 32 32v26L9.5 45z",
  right: "M32 32 54.5 19v26L32 58z",
} as const;
export const MARK_OUTLINE = "M32 6 54.5 19v26L32 58 9.5 45V19z";
/** The pips: one on top, two on the left face, three on the right. [cx, cy, rx, ry]. */
export const MARK_PIPS: readonly (readonly [number, number, number, number])[] = [
  [32, 19, 4.6, 2.7],
  [16.3, 30.8, 2.7, 3.3],
  [25.2, 46.2, 2.7, 3.3],
  [49.4, 27.9, 2.7, 3.3],
  [43.3, 38.6, 2.7, 3.3],
  [37.1, 49.3, 2.7, 3.3],
];

/** The mark as a standalone SVG string (app/icon.svg is this on a gunmetal tile; tests/logo.test.ts keeps them in step). */
export function markSvg(red = MARK_RED, tile: string | null = "#16181e"): string {
  const pips = MARK_PIPS.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>`).join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}">` +
    (tile ? `<rect width="64" height="64" rx="14" fill="${tile}"/>` : "") +
    `<path d="${MARK_OUTLINE}" fill="${red}" stroke="${red}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="${MARK_FACES.top}" fill="#fff" fill-opacity=".22"/>` +
    `<path d="${MARK_FACES.right}" fill="#000" fill-opacity=".28"/>` +
    pips +
    `</svg>`
  );
}
