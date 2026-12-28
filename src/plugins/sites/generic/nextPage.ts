import { trusted } from '../../../core/trusted';
import { findNext } from './findNext';
import { harvest } from './harvest';
import { scan } from './scan/scan';
import { S } from '../../../state/S';

export async function nextPage(g, gen) {
  if (g.next === undefined) g.next = findNext(document, location.href, g);
  const url = g.next;
  if (!url) return 0;
  g.visited.add(url);
  g.next = '';
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok || gen !== S.gen) return 0;
  const doc = new DOMParser().parseFromString(trusted(await res.text()), 'text/html');
  if (gen !== S.gen) return 0;
  g.next = findNext(doc, url, g);
  return harvest(scan(doc, url, false), g);
}
