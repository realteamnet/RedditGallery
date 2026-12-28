import { cfg } from '../../core/cfg';
import { scrollStep } from './scrollStep';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

export function startScroll() {
  if (st.scrollRAF || !cfg.autoScroll || !dom.app.classList.contains('open')) return;
  st.scrollLast = 0;
  st.scrollFrac = 0;
  st.scrollRAF = requestAnimationFrame(scrollStep);
}
