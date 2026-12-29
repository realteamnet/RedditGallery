import { colCountByRows } from './colCountByRows';
import { colCountByWidth } from './colCountByWidth';
import { AUTO_BY_ROWS } from './constants';
import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';

// A chosen number is used as it is. Auto: one column per 230px of width. The rule that
// went by the height of the window (colCountByRows) is kept behind AUTO_BY_ROWS.
export function colCount() {
  if (cfg.columns) return cfg.columns;
  return AUTO_BY_ROWS && dom.scroller.clientWidth >= 700 && dom.scroller.clientHeight > 0 ? colCountByRows() : colCountByWidth();
}
