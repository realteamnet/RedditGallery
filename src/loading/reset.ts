import { layoutCols } from '../grid/layoutCols';
import { refreshHeader } from '../header/refreshHeader';
import { loadMore } from './loadMore';
import { updateCount } from './updateCount';
import { S } from '../state/S';
import { st } from '../state/st';
import { dom } from '../ui/dom';

export function reset() {
  S.tiles.forEach((t) => t.el._stop?.());
  st.io.disconnect();
  st.lazy.disconnect();
  S.gen++;
  Object.assign(S, { after: null, loading: false, done: false, emptyStreak: 0, dupes: 0, all: [], tiles: [], slides: [] });
  S.seen.clear();
  S.media.clear();
  layoutCols();
  dom.scroller.scrollTop = 0;
  updateCount();
  refreshHeader();
  loadMore();
}
