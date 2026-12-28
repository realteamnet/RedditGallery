import { showSlide } from './showSlide';
import { cfg } from '../core/cfg';
import { renderMute } from '../header/sound/renderMute';
import { applyMute } from '../video/applyMute';
import { S } from '../state/S';
import { st } from '../state/st';
import { holdTile } from '../tiles/holdTile';
import { dom } from '../ui/dom';

export function openLb(i) {
  if (S.slides[i]?.tile !== st.heldTile) holdTile(null);
  dom.lb.classList.add('open');
  // The expanded view is muted every time it opens; sound is turned up there each time.
  if (!cfg.muted) { cfg.muted = true; renderMute(); applyMute(); }
  for (const t of S.tiles) t.el._stop?.();     // nothing keeps playing behind the preview
  showSlide(i);
}
