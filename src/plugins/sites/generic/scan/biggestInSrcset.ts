import { abs } from './abs';

export function biggestInSrcset(set, base) {
  let best = '', score = 0;
  for (const part of (set || '').split(/,\s+/)) {
    const [u, d] = part.trim().split(/\s+/);
    const n = parseFloat(d) || 1;                  // "640w" or "2x"
    if (u && n >= score) { score = n; best = u; }
  }
  return best ? abs(best, base) : '';
}
