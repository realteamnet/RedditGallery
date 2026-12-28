import { showSlide } from '../showSlide';
import { WHEEL_STEPS } from './constants';
import { drawZoom } from './drawZoom';
import { media } from './media';
import { mid } from './mid';
import { pinchMove } from './pinchMove';
import { span } from './span';
import { zoomAt } from './zoomAt';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

export function initZoom() {
  dom.lb.addEventListener('wheel', (e) => {
    const t = e.composedPath()[0] as HTMLElement;
    if (!dom.lb.classList.contains('open') || dom.reportBox.contains(t) || dom.cmtBox.contains(t)) return;   // those scroll themselves
    const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 600 : 1);   // lines / pages to pixels
    if (e.ctrlKey) {                                   // also what a trackpad pinch sends
      e.preventDefault();
      zoomAt(st.zoom * Math.exp(-dy * 0.002), e.clientX, e.clientY);
      return;
    }
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    // With WHEEL_STEPS a picture taller than the screen (fit width) scrolls to its end first.
    // Without it the wheel always zooms; such a picture is moved by dragging it.
    const canScroll = dy > 0 ? dom.stage.scrollTop + dom.stage.clientHeight < dom.stage.scrollHeight - 1 : dom.stage.scrollTop > 0;
    if (WHEEL_STEPS && st.zoom === 1 && dom.stage.contains(t) && canScroll) return;
    // The wheel zooms around the pointer, like a pinch. With WHEEL_STEPS it does so only
    // over the media and steps to the next / previous item beside it (meant to become a
    // desktop setting one day).
    const m = media(), r = m?.getBoundingClientRect();
    if (!WHEEL_STEPS || st.zoom !== 1 || (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)) {
      e.preventDefault();
      zoomAt(st.zoom * Math.exp(-dy * 0.002), e.clientX, e.clientY);
      st.zoomWheelAt = e.timeStamp;
      return;
    }
    e.preventDefault();
    // The tail of a zoom-out must not run on into the next item.
    if (e.timeStamp - st.zoomWheelAt < 400) { st.zoomWheelAt = e.timeStamp; return; }
    // Trackpads send a stream of small events: add them up and allow one step per gesture.
    if (e.timeStamp - st.wheelAt > 200) st.wheelSum = 0;
    st.wheelAt = e.timeStamp;
    st.wheelSum += dy;
    if (Math.abs(st.wheelSum) < 50 || e.timeStamp - st.stepAt < 300) return;
    st.stepAt = e.timeStamp;
    showSlide(st.lbIdx + Math.sign(st.wheelSum), Math.sign(st.wheelSum));
    st.wheelSum = 0;
  }, { passive: false });
  dom.lb.addEventListener('touchstart', (e) => {
    const t = e.composedPath()[0] as HTMLElement;
    if (e.touches.length !== 2 || !media() || !(t === dom.stage || dom.stage.contains(t))) { st.pinch = null; return; }
    const [x, y] = mid(e);
    st.pinch = { d: span(e), z: st.zoom, x, y };
    st.drag = null;
    dom.stage.classList.remove('panning');
    dom.lb.addEventListener('touchmove', pinchMove, { passive: false });
  }, { passive: true });
  for (const ev of ['touchend', 'touchcancel']) dom.lb.addEventListener(ev, (e: TouchEvent) => {
    if (e.touches.length >= 2) return;
    st.pinch = null;
    dom.lb.removeEventListener('touchmove', pinchMove);
  }, { passive: true });
  dom.lb.addEventListener('gesturestart', (e) => e.preventDefault());   // Safari's own page pinch
  dom.lb.addEventListener('pointerdown', () => { st.panned = false; }, true);   // a drag with no click after it
  dom.stage.addEventListener('pointerdown', (e) => {
    if (e.button || st.pinch) return;
    if (st.zoom === 1) {
      // Fit width: the mouse drags a picture that is taller than the view (touch scrolls it natively).
      if (e.pointerType !== 'mouse' || e.composedPath()[0] === dom.stage || dom.stage.scrollHeight <= dom.stage.clientHeight + 1) return;
      e.preventDefault();
      st.drag = { scroll: true, top: dom.stage.scrollTop, left: dom.stage.scrollLeft, sx: e.clientX, sy: e.clientY };
      dom.stage.classList.add('panning');
      try { dom.stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      return;
    }
    e.preventDefault();
    st.drag = { x: e.clientX - st.panX, y: e.clientY - st.panY, sx: e.clientX, sy: e.clientY };
    dom.stage.classList.add('panning');
    try { dom.stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  });
  dom.stage.addEventListener('pointermove', (e) => {
    if (!st.drag || st.pinch) return;
    if (st.drag.scroll) {
      dom.stage.scrollTop = st.drag.top - (e.clientY - st.drag.sy);
      dom.stage.scrollLeft = st.drag.left - (e.clientX - st.drag.sx);
      return;
    }
    st.panX = e.clientX - st.drag.x;
    st.panY = e.clientY - st.drag.y;
    drawZoom();
  });
  for (const ev of ['pointerup', 'pointercancel']) {
    dom.stage.addEventListener(ev, (e: PointerEvent) => {
      if (!st.drag) return;
      st.panned = Math.hypot(e.clientX - st.drag.sx, e.clientY - st.drag.sy) > 4;
      st.drag = null;
      dom.stage.classList.remove('panning');
    });
  }
}
