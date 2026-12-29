import { cfg } from '../core/cfg';
import { applyMute } from '../video/applyMute';
import { st } from '../state/st';

export function holdTile(t) {
  if (st.heldTile && st.heldTile !== t) st.heldTile._held = false;
  st.heldTile = t;
  if (t) t._held = true;
  if (!cfg.muted) applyMute();                         // the held tile is the one that is heard
}
