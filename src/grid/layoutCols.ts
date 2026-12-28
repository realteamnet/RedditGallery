import { colCount } from './colCount';
import { GAP } from './constants';
import { place } from './place';
import { updateGridHeight } from './updateGridHeight';
import { S } from '../state/S';
import { st } from '../state/st';
import { dom } from '../ui/dom';

// Tiles are repositioned in place, not removed and re-added, so playing videos keep playing.
export function layoutCols() {
  st.colN = colCount();
  st.colW = (dom.grid.clientWidth - GAP * (st.colN - 1)) / st.colN;
  st.colH = Array.from({ length: st.colN }, () => 0);
  if (!S.tiles.length) dom.grid.replaceChildren();
  S.tiles.forEach((t) => place(t, false));
  updateGridHeight();
}
