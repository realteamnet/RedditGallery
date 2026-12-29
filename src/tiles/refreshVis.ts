import { S } from '../state/S';
import { dom } from '../ui/dom';

// Which tiles are on screen, measured now. The observer normally keeps `_vis` current, but
// after the tab was away (or the page was restored) its last report can be stale, and then
// nothing on screen would start again.
export function refreshVis() {
  if (!dom.app.classList.contains('open') || dom.lb.classList.contains('open')) return;
  const view = dom.scroller.getBoundingClientRect();
  if (!view.height) return;
  for (const t of S.tiles) {
    const r = t.el.getBoundingClientRect();
    t.el._vis = r.height > 0 && r.bottom > view.top && r.top < view.bottom;
  }
}
