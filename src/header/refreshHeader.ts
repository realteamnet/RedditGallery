import { SORTS } from '../plugins/sites/reddit/source/constants';
import { currentSort } from '../plugins/sites/reddit/source/currentSort';
import { S } from '../state/S';
import { st } from '../state/st';
import { $ } from '../ui/select';
import { trail } from '../util/trail';

// Header controls
export function refreshHeader() {
  const here = st.site.where();
  $('#where').textContent = here.text;
  $('#where').title = here.title;
  for (const [id, d, word] of [['#navBack', -1, 'Back'], ['#navFwd', 1, 'Forward']] as const) {
    const e = trail.peek(d), b = $(id);
    b.hidden = !e;
    b.title = e ? `${word} to ${e.text || 'the gallery page you came from'} (swipe in from the screen edge)` : '';
    b.setAttribute('aria-label', b.title);
  }
  const s = currentSort();
  $<HTMLSelectElement>('#sort').value = SORTS.includes(s) && s !== 'best' ? s : '';
  $<HTMLSelectElement>('#time').value = S.query.get('t') || 'day';
  $<HTMLSelectElement>('#time').hidden = !(s === 'top' || s === 'controversial');
}
