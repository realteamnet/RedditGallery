import { layoutCols } from './layoutCols';
import { loadMore } from '../loading/loadMore';
import { maybeFill } from '../loading/maybeFill';
import { S } from '../state/S';
import { st } from '../state/st';
import { dom } from '../ui/dom';

export function initGridEvents() {
  dom.statusEl.onclick = () => {
    if (S.loading || S.done) return;
    S.emptyStreak = 0;
    dom.statusEl.classList.remove('err');
    loadMore();
  };
  dom.scroller.addEventListener('scroll', () => {
    if (st.fillQueued) return;
    st.fillQueued = true;
    requestAnimationFrame(() => { st.fillQueued = false; maybeFill(false); });
  }, { passive: true });
  new ResizeObserver(() => {
    const w = dom.grid.clientWidth;
    if (!w || w === st.lastGridW) return;
    st.lastGridW = w;
    clearTimeout(st.resizeTimer);
    st.resizeTimer = setTimeout(() => { if (dom.app.classList.contains('open')) layoutCols(); }, 120);
  }).observe(dom.grid);
}
