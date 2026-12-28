import { media } from './zoom/media';
import { st } from '../state/st';
import { dom } from '../ui/dom';

// The bar under the media. It is centred on the stage and sits just under the media's
// bottom edge, or along the bottom of the stage when the media reaches further down
// (zoomed, or fit to the width). Its width does not follow the media: with a video it
// takes the room there is, up to 720px, so the seek slider is long enough to use on a
// phone; with a picture it is only as wide as its buttons.
export function placeVc() {
  const v = media();
  if (!v) return 0;
  const h = dom.vc.offsetHeight || 44, room = dom.stage.offsetWidth - 24;
  const floor = dom.stage.offsetTop + dom.stage.offsetHeight - h - 6;
  let top = floor;
  if (v.offsetWidth && !dom.stage.classList.contains('zoomed')) top = Math.min(dom.stage.offsetTop + v.offsetTop + v.offsetHeight + 6, floor);
  st.seekW = 0;                                        // its track may have a new width
  st.seekPx = -1;
  dom.vc.style.width = v.tagName === 'VIDEO' ? Math.min(720, room) + 'px' : '';
  dom.vc.style.maxWidth = room + 'px';
  dom.vc.style.left = dom.stage.offsetLeft + dom.stage.offsetWidth / 2 + 'px';   // the CSS moves it back by half its width
  dom.vc.style.top = top + 'px';
  return h + 6;
}
