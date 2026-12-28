// Reddit's players live in (open) shadow roots. The one that is playing, or has played,
// tells the current setting best; players that never started are muted for autoplay.
export function redditSound() {
  const vids = [];
  const walk = (r, depth) => {
    for (const n of r.querySelectorAll('*')) {
      if (n.id === 'wg-host') continue;
      if (n.tagName === 'VIDEO') vids.push(n);
      else if (n.shadowRoot && depth < 5) walk(n.shadowRoot, depth + 1);
    }
  };
  try { walk(document, 0); } catch { return null; }
  const v = vids.find((x) => !x.paused) || vids.find((x) => x.currentTime > 0) || vids[0];
  return v ? { muted: !!v.muted, volume: Math.round(v.volume * 100) / 100 } : null;
}
