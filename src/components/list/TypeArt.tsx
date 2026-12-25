// One small drawing per kind of product (lib/catalog.ts TYPES), ours: a box, a shield, a book, a pot of paint. Never a maker's art.
const ART: Record<string, React.ReactNode> = {
  "starter-sets": (
    <>
      <path fill="#b8772a" d="M5 13 20 7l15 6-15 6z" />
      <path fill="#f0b557" d="M5 13v15l15 7V19z" />
      <path fill="#d8953a" d="M35 13v15l-15 7V19z" />
      <path fill="#fff" opacity=".85" d="m9 20 7 3v3l-7-3z" />
    </>
  ),
  "combat-patrols": (
    <>
      <path fill="#3f7fd0" d="M20 4l13 5v10c0 8-5 14-13 17C12 33 7 27 7 19V9z" />
      <path fill="#7fb4f2" d="M20 4v32C12 33 7 27 7 19V9z" />
      <path fill="#fff" d="m11 23 9-7 9 7v-5l-9-7-9 7z" />
    </>
  ),
  "army-sets": (
    <>
      <path fill="#8d95a6" d="M9 4h3v32H9z" />
      <path fill="#7a5cd6" d="M12 6h21l-5 8 5 8H12z" />
      <path fill="#a98cf2" d="M12 6h21l-5 8H12z" />
      <circle cx="19" cy="14" r="3" fill="#fff" />
    </>
  ),
  books: (
    <>
      <path fill="#2f8f83" d="M8 6h20a4 4 0 0 1 4 4v24H12a4 4 0 0 1-4-4z" />
      <path fill="#5fc4b5" d="M8 6h18v22H12a4 4 0 0 0-4 3z" />
      <path fill="#fff" d="M12 28h20v4H12a2 2 0 0 1 0-4z" />
      <path fill="#fff" opacity=".9" d="M13 12h9v2h-9zm0 5h6v2h-6z" />
    </>
  ),
  "paint-sets": (
    <>
      <path fill="#e9ecf3" stroke="#aeb5c4" d="M6 10h6v7H6zm11 0h6v7h-6zm11 0h6v7h-6z" />
      <rect x="4" y="17" width="10" height="16" rx="2" fill="#e2679f" />
      <rect x="15" y="17" width="10" height="16" rx="2" fill="#38a88b" />
      <rect x="26" y="17" width="10" height="16" rx="2" fill="#4c86dd" />
    </>
  ),
  paints: (
    <>
      <path fill="#e9ecf3" stroke="#aeb5c4" d="M11 5h18v9H11z" />
      <path fill="#3aa6c9" d="M9 14h22v16a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5z" />
      <path fill="#7fd3ea" d="M9 14h9v21h-4a5 5 0 0 1-5-5z" />
      <rect x="13" y="19" width="14" height="8" rx="1" fill="#fff" opacity=".9" />
    </>
  ),
  tools: (
    <>
      <path fill="#b8772a" d="M22 18 32 5l3 3-10 13z" />
      <path fill="#c9cfdb" d="m17 22 5-5 4 4-5 5z" />
      <path fill="#6b7488" d="M18 22c-7 0-6 7-12 11 8 3 15-1 15-8z" />
      <path fill="#d94fa0" d="M6 33c3-2 5-4 7-7l5 5c-3 3-8 3-12 2z" />
    </>
  ),
  terrain: (
    <>
      <path fill="#7e8798" d="M6 34V12h5v4h4v-4h5v22z" />
      <path fill="#a7afbe" d="M6 34V12h5v22z" />
      <path fill="#959eae" d="M20 34V20h4v3h4v-3h5l1 14z" />
      <path fill="#2b303d" d="M11 34v-7a3 3 0 0 1 6 0v7z" />
      <path fill="#5fae62" d="M3 34h34v3H3z" />
    </>
  ),
  accessories: (
    <>
      <rect x="5" y="14" width="18" height="18" rx="4" transform="rotate(-10 14 23)" fill="#f2f4f8" stroke="#aeb5c4" />
      <g fill="#2b303d">
        <circle cx="10" cy="19" r="2" />
        <circle cx="14" cy="23" r="2" />
        <circle cx="18" cy="27" r="2" />
      </g>
      <rect x="21" y="7" width="14" height="14" rx="3" transform="rotate(12 28 14)" fill="#ee9a3b" />
      <circle cx="28" cy="14" r="2" fill="#fff" />
    </>
  ),
  miniatures: (
    <>
      <ellipse cx="20" cy="33" rx="13" ry="4" fill="#6b7488" />
      <path fill="#5f9f58" d="M13 31c0-9 2-14 7-14s7 5 7 14z" />
      <circle cx="20" cy="12" r="6" fill="#8cc97f" />
      <path fill="#2b303d" d="M16 11h8v3h-8z" />
      <path fill="#c9cfdb" d="M29 6h2v24h-2z" />
    </>
  ),
};

export function TypeArt({ type, size = 30 }: { type: string; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="shrink-0">
      {ART[type] ?? ART.miniatures}
    </svg>
  );
}
