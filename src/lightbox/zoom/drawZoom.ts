import { media } from './media';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';
import { clamp } from '../../util/clamp';

export function drawZoom() {
  const m = media();
  if (m && st.zoom !== 1) {
    // Zooming a picture that was scrolled (fit width): the zoomed stage does not scroll, so
    // what was scrolled becomes part of the pan and the picture stays where it is.
    if (!dom.stage.classList.contains('zoomed')) { st.panX -= dom.stage.scrollLeft; st.panY -= dom.stage.scrollTop; }
    // The view is the stage, down to the bottom of the window (zoomed media shows behind
    // the bars there). Larger than the view: an edge stops at the view's edge, so the
    // corners lock. Smaller: it stays wholly inside.
    const lim = (pan, at, size, view) => (size > view ? clamp(pan, view - size - at, -at) : clamp(pan, -at, view - size - at));
    st.panX = lim(st.panX, m.offsetLeft, m.offsetWidth * st.zoom, dom.stage.clientWidth);
    st.panY = lim(st.panY, m.offsetTop, m.offsetHeight * st.zoom, dom.lb.clientHeight - dom.stage.offsetTop);
  }
  if (m) m.style.transform = st.zoom === 1 ? '' : `translate(${st.panX}px,${st.panY}px) scale(${st.zoom})`;
  dom.stage.classList.toggle('zoomed', st.zoom !== 1);
}
