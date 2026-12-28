import { coverPage } from './coverPage';
import { syncFab } from './syncFab';
import { closeLb } from '../lightbox/closeLb';
import { S } from '../state/S';
import { dom } from '../ui/dom';

// hideGallery only hides the overlay; closeGallery is the user leaving gallery mode for this page.
export function hideGallery() {
  closeLb();
  dom.app.classList.remove('open');
  S.tiles.forEach((t) => t.el._stop?.());
  coverPage(false);
  syncFab();
  document.documentElement.style.overflow = '';
}
