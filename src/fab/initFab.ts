import { fabDrop } from './fabDrop';
import { placeFab } from './placeFab';
import { toggle } from '../gallery/toggle';
import { st } from '../state/st';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';
import { openUpdate } from '../update/openUpdate';

export function initFab() {
  placeFab();
  dom.fab.addEventListener('pointerdown', (e) => {
    st.fabDragged = false;
    if (e.button) return;
    st.fabDrag = { x: e.clientX, y: e.clientY, pos: null };
    try { dom.fab.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
  });
  dom.fab.addEventListener('pointermove', (e) => {
    if (!st.fabDrag) return;
    if (!st.fabDrag.pos && Math.hypot(e.clientX - st.fabDrag.x, e.clientY - st.fabDrag.y) < 8) return;   // still a click
    const top = e.clientY - dom.fab.offsetHeight / 2;
    st.fabDrag.pos = { x: e.clientX / innerWidth, y: top < 24 ? 0 : top / innerHeight };          // near the top it docks again
    dom.fab.classList.add('drag');
    placeFab(st.fabDrag.pos);
  });
  dom.fab.addEventListener('pointerup', fabDrop);
  dom.fab.addEventListener('pointercancel', fabDrop);
  dom.fab.onclick = (e) => {
    if (st.fabDragged) { st.fabDragged = false; return; }
    // With pointer capture the click is reported on the button itself, so go by where it landed.
    const chip = $('.fab .fu'), r = chip.getBoundingClientRect();
    const onChip = e.target === chip || (r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
    if (onChip && !chip.hidden) openUpdate(); else toggle();
  };
}
