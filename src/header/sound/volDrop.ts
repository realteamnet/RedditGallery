import { saveSound } from './saveSound';
import { st } from '../../state/st';

export function volDrop() {
  if (!st.volHold) return;
  clearTimeout(st.volHold.timer);
  const held = st.volHold.open;
  st.volHold = null;
  if (!held) return;
  saveSound();
  st.volSkip = true;                                   // the click that ends a hold changes nothing
  setTimeout(() => { st.volSkip = false; }, 0);
}
