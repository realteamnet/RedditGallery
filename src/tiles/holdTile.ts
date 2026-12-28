import { st } from '../state/st';

export function holdTile(t) {
  if (st.heldTile && st.heldTile !== t) st.heldTile._held = false;
  st.heldTile = t;
  if (t) t._held = true;
}
