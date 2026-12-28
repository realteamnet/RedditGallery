import { GAP } from './constants';
import { spanFor } from './spanFor';
import { updateGridHeight } from './updateGridHeight';
import { st } from '../state/st';
import { dom } from '../ui/dom';

// Tiles are absolutely positioned: each one goes where the columns it covers are shortest.
// A wide tile sits on its tallest column and leaves a hole under the shorter ones, so it
// may drop one column when that leaves a noticeably smaller hole.
export function place(t, updateHeight = true) {
  const want = spanFor(t);
  let span = want, bestCol = 0, bestTop = Infinity, bestCost = Infinity;
  for (let s = want; s >= Math.max(1, want - 1); s--) {
    for (let c = 0; c + s <= st.colN; c++) {
      let top = 0, hole = 0;
      for (let k = c; k < c + s; k++) top = Math.max(top, st.colH[k]);
      for (let k = c; k < c + s; k++) hole += top - st.colH[k];
      const cost = top + hole / s + (want - s) * st.colW * 0.4;
      if (cost < bestCost) { bestCost = cost; bestTop = top; bestCol = c; span = s; }
    }
  }
  const w = span * st.colW + (span - 1) * GAP;
  const h = w * t.ratio;
  Object.assign(t.el.style, {
    left: bestCol * (st.colW + GAP) + 'px',
    top: bestTop + 'px',
    width: w + 'px',
    height: h + 'px',
  });
  for (let k = bestCol; k < bestCol + span; k++) st.colH[k] = bestTop + h + GAP;
  if (t.el.parentNode !== dom.grid) dom.grid.append(t.el);
  if (updateHeight) updateGridHeight();
}
