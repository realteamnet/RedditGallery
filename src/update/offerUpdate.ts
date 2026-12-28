import { store } from '../core/store';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';

// A newer version is shown on the Gallery button (a dot, a short jiggle, and an "Update"
// chip once the button is hovered) and as a button in the gallery header. Nothing opens
// until you ask.
export function offerUpdate(v) {
  const b = $<HTMLButtonElement>('#update'), chip = $('.fab .fu');
  b.textContent = chip.textContent = `Update to ${v}`;
  b.hidden = chip.hidden = false;
  dom.fab.classList.add('new');
  dom.fab.title = `Open gallery (Alt+G). Version ${v} is available: point at the button and choose Update. Drag to move it.`;
  store.set('newVersion', v);                      // so the next page can offer it without asking the server
}
