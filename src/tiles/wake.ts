import { refreshVis } from './refreshVis';
import { restartGalleryTimer } from './restartGalleryTimer';
import { syncAutoplay } from './syncAutoplay';
import { startScroll } from '../header/autoscroll/startScroll';
import { st } from '../state/st';

// Everything that plays by itself starts again: after the tab was away, after the window
// was, after the page came back from the browser's cache, and once shortly after opening.
export function wake() {
  if (document.hidden) return;
  refreshVis();
  syncAutoplay();
  if (!st.galleryTimer) restartGalleryTimer();          // a running one keeps its beat
  st.scrollHold = false;                               // a pointer that went down before leaving never came up
  startScroll();
}
