import { openLb } from '../lightbox/openLb';
import { S } from '../state/S';

// After a reload, page through the feed until the item the lightbox was on shows up again.
export function maybeRestore() {
  const r = S.restore;
  if (!r) return;
  const i = S.slides.findIndex((sl) => sl.post.name === r.id && sl.pos === r.pos);
  if (i >= 0) {
    S.restore = null;
    openLb(i);
    return;
  }
  if (S.done || ++S.restoreTries > 12) S.restore = null;   // it has gone, or it is too far down
}
