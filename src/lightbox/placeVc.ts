import { media } from './zoom/media';
import { st } from '../state/st';
import { dom } from '../ui/dom';
import { clamp } from '../util/clamp';

// Lightbox
// The arrows sit over the sides of the stage. Where the media reaches under them and
// there is free room below it (a landscape picture on a portrait screen), they go under
// the media instead. Offsets, not client rectangles: those move with the slide animation
// and the zoom.
// The video's control bar floats just under the bottom edge of the video, as wide as the
// video. While zoomed the video no longer has a visible bottom edge, so the bar floats
// along the bottom of the stage (just above the post buttons) until the zoom is undone.
export function placeVc() {
  const v = media();
  if (!v) return 0;
  const h = dom.vc.offsetHeight || 44, lo = dom.stage.offsetLeft + 12, hi = dom.stage.offsetLeft + dom.stage.offsetWidth - 12;
  const floor = dom.stage.offsetTop + dom.stage.offsetHeight - h - 6;
  let w = Math.min(900, hi - lo), cx = (lo + hi) / 2, top = floor;
  if (v.offsetWidth && !dom.stage.classList.contains('zoomed')) {
    w = clamp(v.offsetWidth, Math.min(320, hi - lo), hi - lo);
    cx = dom.stage.offsetLeft + v.offsetLeft + v.offsetWidth / 2;
    top = Math.min(dom.stage.offsetTop + v.offsetTop + v.offsetHeight + 6, floor);
  }
  st.seekW = 0;                                        // its track may have a new width
  st.seekPx = -1;
  dom.vc.style.width = w + 'px';
  dom.vc.style.left = clamp(cx - w / 2, lo, Math.max(lo, hi - w)) + 'px';
  dom.vc.style.top = top + 'px';
  return h + 6;
}
