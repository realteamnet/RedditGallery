// Swap a playing element to another file without losing its place.
export function swapSrc(v, url) {
  const t = v.currentTime, playing = !v.paused, before = v.src;
  v.src = url;
  v.addEventListener('error', () => { if (v.src === url) swapSrc(v, before); }, { once: true });
  v.addEventListener('loadedmetadata', () => { try { if (t) v.currentTime = t; } catch { /* ignore */ } }, { once: true });
  if (playing) v.play().catch(() => {});
}
