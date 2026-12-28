import { layoutCols } from '../grid/layoutCols';
import { matchesFilter } from './matchesFilter';
import { maybeFill } from './maybeFill';
import { refreshStatus } from './refreshStatus';
import { updateCount } from './updateCount';
import { S } from '../state/S';
import { st } from '../state/st';
import { addPost } from '../tiles/addPost';
import { dom } from '../ui/dom';

// Re-apply the type filter to posts already downloaded (no new requests).
export function rebuild() {
  S.restore = null;
  S.tiles.forEach((t) => t.el._stop?.());
  st.io.disconnect();
  st.lazy.disconnect();
  Object.assign(S, { tiles: [], slides: [], emptyStreak: 0 });
  layoutCols();
  dom.scroller.scrollTop = 0;
  for (const r of S.all) {
    const shown = r.items.filter(matchesFilter);
    if (shown.length) addPost(r.post, shown);
  }
  updateCount();
  if (!S.loading) refreshStatus();
  maybeFill(true);
}
