import { pageKey } from '../core/pageKey';
import { hideGallery } from './hideGallery';
import { openGallery } from './openGallery';
import { wantGallery } from './wantGallery';
import { st } from '../state/st';
import { dom } from '../ui/dom';

export function navCheck() {
  if (location.href === st.lastHref) return;
  st.lastHref = location.href;
  const key = pageKey();
  const keyChanged = key !== st.lastKey;              // pageKey ignores tracking params Reddit adds to the same page
  st.lastKey = key;
  const isOpen = dom.app.classList.contains('open');
  if (wantGallery()) { if (!isOpen || keyChanged) openGallery(true); }
  else if (isOpen && keyChanged) hideGallery();    // went Back/Forward to a page that isn't in gallery mode
  st.site.button(true, true);                         // the site may have rebuilt the place its button lives in
}
