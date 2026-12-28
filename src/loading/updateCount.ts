import { S } from '../state/S';
import { $ } from '../ui/select';

export function updateCount() {
  $('#count').textContent = S.tiles.length
    ? `${S.tiles.length} posts, ${S.slides.length} items` + (S.dupes ? `, ${S.dupes} repost${S.dupes > 1 ? 's' : ''} hidden` : '')
    : '';
}
