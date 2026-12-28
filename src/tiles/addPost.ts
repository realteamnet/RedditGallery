import { layoutCols } from '../grid/layoutCols';
import { place } from '../grid/place';
import { renderNav } from '../lightbox/renderNav';
import { S } from '../state/S';
import { st } from '../state/st';
import { buildTile } from './buildTile';
import { clamp } from '../util/clamp';

export function addPost(post, items) {
  const first = S.slides.length;
  const aspect = (items[0].w || 1) / (items[0].h || 1);           // width / height
  const ratio = clamp(1 / aspect, 0.3, 2.2);                       // height / width, clamped
  // portrait and square -> 1 column, landscape (4:3, 3:2) -> up to 2, widescreen (16:9 and wider) -> up to 3
  const span = aspect >= 1.7 ? 3 : aspect >= 1.2 ? 2 : 1;
  const tile = buildTile(post, items, first);
  items.forEach((item, pos) => S.slides.push({ post, item, pos, count: items.length, tile, first }));
  const rec = { el: tile, ratio, span };
  if (!items[0].w || !items[0].h) {
    tile.querySelector('img')?.addEventListener('load', (e) => {
      const { naturalWidth: w, naturalHeight: h } = e.target as HTMLImageElement;
      if (!w || !h) return;
      rec.ratio = clamp(h / w, 0.3, 2.2);
      rec.span = w / h >= 1.7 ? 3 : w / h >= 1.2 ? 2 : 1;
      clearTimeout(st.reflow);
      st.reflow = setTimeout(layoutCols, 150);
    }, { once: true });
  }
  S.tiles.push(rec);
  place(rec);
  if (st.lbIdx === first - 1) renderNav();
  st.lazy.observe(tile);
  if (tile._vid || tile._gallery) st.io.observe(tile);
}
