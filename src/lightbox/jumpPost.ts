import { showSlide } from './showSlide';
import { S } from '../state/S';
import { st } from '../state/st';

// To another post: its first item going forward; going back, the previous post's first item too.
export function jumpPost(d) {
  const cur = S.slides[st.lbIdx];
  if (!cur) return;
  const to = d < 0 ? S.slides[cur.first - 1]?.first : cur.first + cur.count;
  if (S.slides[to]) showSlide(to);
}
