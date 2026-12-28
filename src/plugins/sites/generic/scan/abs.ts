export function abs(u, base) {
  if (!u) return '';                               // an empty address would resolve to the page itself
  try { const x = new URL(u, base); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; }
}
