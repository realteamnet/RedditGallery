import { GAP, LANDSCAPE, MAX_AUTO_COLS, MIN_AUTO_COL, ROWS_ON_SCREEN } from './constants';
import { dom } from '../ui/dom';

// Auto on a desktop screen: the column count at which about ROWS_ON_SCREEN landscape tiles
// stack in the height of the window. A landscape tile is two columns wide from four
// columns up (spanFor), which is why every count is tried instead of solved for. On a
// low window that would mean very narrow columns, so there is a least column width.
export function colCountByRows() {
  const w = dom.scroller.clientWidth, h = dom.scroller.clientHeight;
  let best = 1, off = Infinity;
  for (let n = 1; n <= MAX_AUTO_COLS; n++) {
    const colW = (w - GAP * (n - 1)) / n, span = n >= 4 ? 2 : 1;
    if (n > 1 && colW < MIN_AUTO_COL) break;
    const tileH = (colW * span + GAP * (span - 1)) / LANDSCAPE;
    const d = Math.abs((h + GAP) / (tileH + GAP) - ROWS_ON_SCREEN);
    if (d < off) { off = d; best = n; }
  }
  return best;
}
