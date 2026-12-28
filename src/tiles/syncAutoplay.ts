import { S } from '../state/S';
import { canAutoplay } from './canAutoplay';

export function syncAutoplay() {
  for (const t of S.tiles) {
    const n = t.el;
    if (!n._vid) continue;
    if (canAutoplay(n)) n._play();
    else if (!n._hover) n._stop();
  }
}
