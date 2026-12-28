import { colCountByRows } from './colCountByRows';
import { colCountByWidth } from './colCountByWidth';
import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';

// A chosen number is used as it is. Auto: by the height of the window on a desktop
// screen, by the width on a phone (or when the height is not known yet).
export function colCount() {
  if (cfg.columns) return cfg.columns;
  return dom.scroller.clientWidth >= 700 && dom.scroller.clientHeight > 0 ? colCountByRows() : colCountByWidth();
}
