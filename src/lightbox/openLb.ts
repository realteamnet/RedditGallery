import { showSlide } from './showSlide';
import { S } from '../state/S';
import { st } from '../state/st';
import { holdTile } from '../tiles/holdTile';
import { dom } from '../ui/dom';

export function openLb(i) {
  if (S.slides[i]?.tile !== st.heldTile) holdTile(null);
  dom.lb.classList.add('open');
  for (const t of S.tiles) t.el._stop?.();     // nothing keeps playing behind the preview
  showSlide(i);
}
