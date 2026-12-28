import { backdrop } from './backdrop';
import { closeLb } from './closeLb';
import { jumpPost } from './jumpPost';
import { placeNav } from './placeNav';
import { stepItem } from './stepItem';
import { togglePlay } from './videobar/togglePlay';
import { DOUBLE_ZOOM } from './zoom/constants';
import { media } from './zoom/media';
import { resetZoom } from './zoom/resetZoom';
import { zoomAt } from './zoom/zoomAt';
import { hidePanels } from '../plugins/sites/reddit/actions/hidePanels';
import { st } from '../state/st';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';

export function initLightbox() {
  st.navWatch = new ResizeObserver(placeNav);
  $<HTMLButtonElement>('.prev.jump').onclick = () => jumpPost(-1);
  $<HTMLButtonElement>('.next.jump').onclick = () => jumpPost(1);
  $<HTMLButtonElement>('.prev.step').onclick = () => stepItem(-1);
  $<HTMLButtonElement>('.next.step').onclick = () => stepItem(1);
  $<HTMLButtonElement>('.lbclose').onclick = closeLb;
  dom.lb.addEventListener('click', (e) => {
    if (st.panned) { st.panned = false; return; }            // the end of a drag, not a click
    const t = e.composedPath()[0], m = media();
    const r = m && (t === m || t === dom.stage) ? m.getBoundingClientRect() : null;
    const onMedia = !!r && (t === m || (r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom));
    if (onMedia) {
      const video = m.tagName === 'VIDEO';
      st.taps = e.timeStamp - st.tapAt < 400 && Math.hypot(e.clientX - st.tapX, e.clientY - st.tapY) < 30 ? st.taps + 1 : 1;
      st.tapAt = e.timeStamp; st.tapX = e.clientX; st.tapY = e.clientY;
      // On a video the first tap has already played / paused it: the second takes that back.
      if (st.taps === 2) { if (video) togglePlay(); if (st.zoom === 1) zoomAt(DOUBLE_ZOOM, e.clientX, e.clientY); }
      else if (st.taps >= 3) { st.taps = 0; resetZoom(); }
      else if (video && st.taps === 1) togglePlay();
      return;
    }
    st.taps = 0;
    if (!backdrop(t)) return;
    if (st.zoom !== 1) { resetZoom(); return; }           // out of the zoom first, not out of the lightbox
    if (dom.reportBox.hidden) closeLb(); else hidePanels();
  });
  dom.lb.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });   // no autoscroll cursor
  dom.lb.addEventListener('auxclick', (e) => { if (e.button === 1) { e.preventDefault(); closeLb(); } });
}
