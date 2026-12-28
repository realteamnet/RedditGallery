import { closeLb } from '../lightbox/closeLb';
import { reset } from '../loading/reset';

// Reachable in fullscreen, where the browser's own reload button is out of sight.
export function refreshFeed(e) {
  if (e && e.shiftKey) { closeLb(); reset(); return; }   // shift: just fetch the listing again
  location.reload();
}
