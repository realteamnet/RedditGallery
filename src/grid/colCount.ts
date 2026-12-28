import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';
import { clamp } from '../util/clamp';

export function colCount() {
  return cfg.columns || clamp(Math.round(dom.scroller.clientWidth / 230), 1, 8);
}
