import { NEXT_TEXT } from './constants';
import { abs } from './scan/abs';

export function findNext(doc, base, g) {
  const links = [
    doc.querySelector('link[rel~="next"][href]'), doc.querySelector('a[rel~="next"][href]'),
    ...[...doc.querySelectorAll('a[href]')].filter((a) => NEXT_TEXT.test(a.textContent) ||
      /\bnext\b/i.test((a.getAttribute('aria-label') || '') + ' ' + (a.getAttribute('class') || ''))),
  ];
  for (const n of links) {
    const u = n ? abs(n.getAttribute('href'), base).split('#')[0] : '';
    if (u && new URL(u).origin === location.origin && !g.visited.has(u)) return u;
  }
  return '';
}
