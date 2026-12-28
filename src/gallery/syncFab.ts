import { st } from '../state/st';
import { dom } from '../ui/dom';

// The corner button, unless the plugin has put a button of its own on the page.
export function syncFab() {
  dom.fab.hidden = dom.app.classList.contains('open') || st.site.fabHidden();
}
