import { store } from '../core/store';
import { dom } from '../ui/dom';
import { clamp } from '../util/clamp';

// The Gallery button sits at the top edge like a notch. It can be dragged along that edge,
// or off it to anywhere on the page; the place is remembered (as fractions of the window).
export function placeFab(p = store.get('fabPos', null) || { x: 0.5, y: 0 }) {
  dom.fab.classList.toggle('free', p.y > 0);
  dom.fab.style.left = clamp(p.x, 0.06, 0.94) * 100 + '%';
  dom.fab.style.top = p.y > 0 ? `min(${p.y * 100}%, calc(100% - 44px))` : '0';
}
