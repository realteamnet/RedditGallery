import { cfg } from '../core/cfg';
import { st } from '../state/st';

// How many columns a tile covers: landscape media gets extra width so it isn't tiny.
export function spanFor(t) {
  return cfg.wide ? Math.min(t.span, Math.max(1, st.colN >> 1)) : 1;   // a wide tile takes half the width at most
}
