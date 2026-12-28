import { store } from '../core/store';
import { st } from '../state/st';
import { dom } from '../ui/dom';

export function fabDrop() {
  const d = st.fabDrag;
  st.fabDrag = null;
  dom.fab.classList.remove('drag');
  if (!d?.pos) return;
  st.fabDragged = true;                                // the click that ends a drag opens nothing
  store.set('fabPos', d.pos);
}
