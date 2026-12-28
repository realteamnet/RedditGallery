// The candidates that belong to the page's media grid. `sigs` collects the grid's
// signatures, so later scans and fetched pages recognise more of the same.
export function pickGrid(found, sigs = new Set()) {
  if (found.top >= 6) for (const [sig, n] of found.groups) if (n >= 4) sigs.add(sig);
  const grid = found.items.filter((c) => sigs.has(c.sig));
  // No repeating structure: the large pictures (an article's photos, a single-image page).
  return grid.length ? grid : found.items.filter((c) => c.known && Math.min(c.w, c.h) >= 200);
}
