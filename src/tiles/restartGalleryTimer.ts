import { cfg } from '../core/cfg';
import { S } from '../state/S';
import { st } from '../state/st';
import { dom } from '../ui/dom';

export function restartGalleryTimer() {
  clearInterval(st.galleryTimer);
  st.galleryTimer = null;
  if (document.hidden || !cfg.galleryAuto || !(cfg.galleryMs >= 200)) return;
  st.galleryTimer = setInterval(() => {
    if (!dom.app.classList.contains('open') || dom.lb.classList.contains('open')) return;
    for (const t of S.tiles) {
      const n = t.el;
      if (n._gallery && n._vis && !n._hover && !n._held) n._step(1);   // wraps from last back to first
    }
  }, cfg.galleryMs);
}
