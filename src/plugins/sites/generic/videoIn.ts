import { trusted } from '../../../core/trusted';
import { VID_FILE } from './constants';
import { abs } from './scan/abs';

export function videoIn(html, base) {
  const doc = new DOMParser().parseFromString(trusted(html), 'text/html');
  const found = [];
  for (const n of doc.querySelectorAll('video[src],video source[src]')) {
    found.push([n.getAttribute('src'), ['label', 'title', 'res', 'size'].map((k) => n.getAttribute(k) || '').join(' ')]);
  }
  for (const n of doc.querySelectorAll('meta[property^="og:video"],meta[name="twitter:player:stream"]')) found.push([n.getAttribute('content'), '']);
  for (const m of html.matchAll(/["']?(?:video_(?:alt_)?url\d*|contentUrl|videoUrl|file|src)["']?\s*[:=]\s*["'](https?:[^"'\s]+)["']/g)) {
    found.push([m[1].replace(/\\\//g, '/'), '']);
  }
  let best = '', score = -1;
  for (const [u, label] of found) {
    const url = VID_FILE.test(u || '') ? abs(u, base) : '';
    const q = +(/(\d{3,4})p?\b/.exec(label) || /(\d{3,4})p\b/.exec(url) || [0, 0])[1];
    if (url && q > score) { best = url; score = q; }
  }
  return best;
}
