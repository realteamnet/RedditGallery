import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';
import { clamp } from '../util/clamp';

// A chosen number is used as it is. Auto picks 1, 2 or an odd number (3, 5, 7): an even
// count above two becomes the odd one below it.
export function colCount() {
  if (cfg.columns) return cfg.columns;
  const n = clamp(Math.round(dom.scroller.clientWidth / 230), 1, 8);
  return n > 2 && n % 2 === 0 ? n - 1 : n;
}
