import { closeLb } from '../closeLb';
import { showSlide } from '../showSlide';
import { FLICK_MS, SCRUB_SPAN } from './constants';
import { lbVideo } from '../videobar/lbVideo';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';
import { clamp } from '../../util/clamp';
import { trail } from '../../util/trail';

export function initTouch() {
  dom.app.addEventListener('touchstart', (e) => {
    st.edge = null;
    // Over the grid only. In the expanded view a swipe from the edge is an ordinary swipe:
    // the previous or next item.
    if (e.touches.length !== 1 || !dom.app.classList.contains('open') || dom.lb.classList.contains('open') || st.zoom !== 1) return;
    const { clientX: x, clientY: y } = e.touches[0], d = x <= 24 ? -1 : x >= innerWidth - 24 ? 1 : 0;
    if (d && trail.peek(d)) st.edge = { d, x, y };
  }, { capture: true, passive: true });
  dom.app.addEventListener('touchend', (e) => {
    const from = st.edge;
    st.edge = null;
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
    if (dx * -from.d > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) trail.step(from.d);
  }, { capture: true, passive: true });
  dom.app.addEventListener('touchcancel', () => { st.edge = null; }, { capture: true, passive: true });
  dom.lb.addEventListener('touchstart', (e) => {
    const t = e.composedPath()[0] as HTMLElement;
    // a pinch, a panel that scrolls itself, or a control bar (its sliders are dragged, not swiped)
    if (st.edge || e.touches.length > 1 || dom.cmtBox.contains(t) || dom.reportBox.contains(t) || dom.vc.contains(t) || dom.tb.contains(t)) { st.touch = null; return; }
    // A picture taller than the screen scrolls to its end before a swipe up closes it.
    const atEnd = dom.stage.scrollTop + dom.stage.clientHeight >= dom.stage.scrollHeight - 1;
    const { clientX: x, clientY: y } = e.touches[0];
    st.touch = { x, y, atEnd, at: e.timeStamp, video: null };
    const v = lbVideo(), fromEdge = x <= 24 || x >= innerWidth - 24;   // from the edge it steps, it never scrubs
    if (v && !fromEdge && v.duration > 0 && Number.isFinite(v.duration)) st.touch.video = v;
  }, { passive: true });
  dom.lb.addEventListener('touchmove', (e) => {
    const v = st.touch && st.touch.video;
    if (!v || st.zoom !== 1 || e.touches.length > 1) return;
    const { clientX: x, clientY: y } = e.touches[0];
    if (!st.touch.scrub) {
      const dx = x - st.touch.x;
      if (e.timeStamp - st.touch.at < FLICK_MS || Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(y - st.touch.y)) return;
      st.touch.scrub = { x, time: v.currentTime };       // from here, so the picture does not jump
    }
    const span = Math.min(v.duration, SCRUB_SPAN);
    try { v.currentTime = clamp(st.touch.scrub.time + (x - st.touch.scrub.x) / (dom.lb.clientWidth || 1) * span, 0, Math.max(0, v.duration - 0.05)); } catch { /* not seekable yet */ }
  }, { passive: true });
  dom.lb.addEventListener('touchend', (e) => {
    const from = st.touch;
    st.touch = null;
    if (!from || from.scrub || st.zoom !== 1) return;                 // scrubbed a video, or a zoomed picture is being panned
    const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) >= Math.abs(dy)) showSlide(st.lbIdx + (dx < 0 ? 1 : -1));
    else if (dy < -80 && -dy > Math.abs(dx) * 1.5 && from.atEnd) closeLb();
  }, { passive: true });
  dom.lb.addEventListener('touchcancel', () => { st.touch = null; }, { passive: true });
}
