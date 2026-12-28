import { S } from '../state/S';
import { st } from '../state/st';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';

// The arrows say what a step does. A single chevron in the accent colour, with the position
// it leads to underneath, stays inside this post's own pictures; a double chevron moves on
// to another post. At either end of the feed the arrow is dimmed but still takes the click,
// which would otherwise land on the backdrop and close the lightbox.
export function renderNav() {
  const cur = S.slides[st.lbIdx];
  if (!cur) return;
  // Double chevrons go to the previous / next post. A post with several items also has
  // single chevrons that walk its items and wrap round at either end.
  const many = cur.count > 1;
  dom.vc.classList.toggle('four', many);
  for (const [side, d, word] of [['.prev', -1, 'Previous'], ['.next', 1, 'Next']] as const) {
    const jump = $(side + '.jump'), step = $(side + '.step');
    const to = d < 0 ? cur.first - 1 : cur.first + cur.count;
    jump.classList.toggle('end', !S.slides[to]);
    jump.title = S.slides[to] ? `${word} post` : `No ${word.toLowerCase()} post`;
    step.hidden = !many;
    step.title = `${word} item in this post (${(cur.pos + d + cur.count) % cur.count + 1} / ${cur.count})`;
  }
  $('#vcInfo').textContent = cur.count > 1 ? `${cur.pos + 1} / ${cur.count}` : '';
}
