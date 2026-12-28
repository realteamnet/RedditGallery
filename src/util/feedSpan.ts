import { HANDOFF } from '../core/constants';
import { el } from './el';
import { leaveTo } from './leaveTo';

// r/… and u/… go to that page; a modified click opens it in a new tab instead.
export function feedSpan(text: string, src: string, inTile = false): HTMLElement {
  const href = location.origin + '/' + src + '/';
  const n: HTMLElement = el(inTile ? 'span' : 'a', 'go', text);   // a tile is a link already, so no link inside it
  if (!inTile) (n as HTMLAnchorElement).href = href;
  n.title = 'Go to ' + text;
  n.setAttribute('role', 'link');
  n.addEventListener('click', (e: MouseEvent) => {
    if (e.button) return;
    const newTab = e.ctrlKey || e.metaKey || e.shiftKey;
    e.preventDefault();
    e.stopPropagation();
    if (newTab) { try { window.open(href + HANDOFF, '_blank', 'noopener'); } catch { /* blocked */ } } else leaveTo(href, text);
  });
  return n;
}
