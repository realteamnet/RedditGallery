import { GAP } from './constants';
import { S } from '../state/S';
import { st } from '../state/st';
import { dom } from '../ui/dom';

export function updateGridHeight() {
  dom.grid.style.height = S.tiles.length ? Math.max(0, Math.max(...st.colH) - GAP) + 'px' : '0px';
}
