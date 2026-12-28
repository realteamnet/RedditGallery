import { cfg } from '../../core/cfg';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

export function scrollStep(t) {
  if (!cfg.autoScroll || !dom.app.classList.contains('open')) { st.scrollRAF = null; return; }
  st.scrollRAF = requestAnimationFrame(scrollStep);
  const dt = st.scrollLast ? (t - st.scrollLast) / 1000 : 0;
  st.scrollLast = t;
  if (st.scrollHold || dom.lb.classList.contains('open') || dt <= 0 || dt > 0.5) return;
  st.scrollFrac += cfg.scrollSpeed * dt;
  const px = Math.floor(st.scrollFrac);
  if (px < 1) return;
  st.scrollFrac -= px;
  dom.scroller.scrollTop += px;
}
