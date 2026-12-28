import type { Item } from '../../../types/media';
import { matchesFilter } from '../../../loading/matchesFilter';
import { pickGrid } from './scan/pickGrid';
import { S } from '../../../state/S';
import { addPost } from '../../../tiles/addPost';
import { mediaKey } from '../../../util/mediaKey';

export function harvest(found, g) {
  let added = 0;
  for (const c of pickGrid(found, g.sigs)) {
    if (g.done.has(c.node)) continue;
    g.done.add(c.node);
    const item: Item = { type: c.type, src: c.src, thumb: c.thumb, w: c.w, h: c.h, animated: !!c.animated, gif: !!c.gif, external: !!c.external };
    if (c.tile) item.tile = c.tile;
    // A still or a hover clip that links to a page of its own: the real video may be there.
    if (c.link && !c.external && !c.gif && (c.tile || c.type === 'image') && c.link.split('#')[0] !== location.href.split('#')[0] &&
      new URL(c.link).origin === location.origin) item.page = c.link;
    const key = mediaKey([item]);
    if (key) {
      if (S.media.has(key)) continue;              // the same file twice on one page is not a repost
      S.media.add(key);
    }
    let file = c.src.split(/[?#]/)[0].split('/').pop() || '';
    try { file = decodeURIComponent(file); } catch { /* keep it as it is */ }
    const post = { name: 'web:' + (key || c.src), title: c.title || file, link: c.link || c.src, url: c.link || c.src };
    S.all.push({ post, items: [item] });
    if (!matchesFilter(item)) continue;
    addPost(post, [item]);
    added++;
  }
  return added;
}
