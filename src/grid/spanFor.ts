import { cfg } from '../core/cfg';
import { st } from '../state/st';

// How many columns a tile covers: landscape media gets extra width so it isn't tiny.
export function spanFor(t) {
  // Two columns at most, and never more than half the width.
  return cfg.wide ? Math.min(t.span, 2, Math.max(1, st.colN >> 1)) : 1;
}
