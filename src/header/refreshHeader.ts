import { renderFeeds } from './renderFeeds';
import { SORTS } from '../plugins/sites/reddit/source/constants';
import { currentSort } from '../plugins/sites/reddit/source/currentSort';
import { defaultSort } from '../plugins/sites/reddit/source/defaultSort';
import { S } from '../state/S';
import { st } from '../state/st';
import { $ } from '../ui/select';
import { trail } from '../util/trail';

// Header controls
export function refreshHeader() {
  const here = st.site.where();
  $('#where').textContent = here.text;
  $('#where').title = here.title;
  renderFeeds();                                    // on Reddit the label is the first entry of the feeds menu
  for (const [id, d, word] of [['#navBack', -1, 'Back'], ['#navFwd', 1, 'Forward']] as const) {
    const e = trail.peek(d), b = $(id);
    b.hidden = !e;
    b.title = e ? `${word} to ${e.text || 'the gallery page you came from'} (swipe in from the screen edge)` : '';
    b.setAttribute('aria-label', b.title);
  }
  const s = currentSort();
  // The first entry is the page's own order, under its name; the entry of that name
  // further down would be the same thing twice, so it is left out.
  const sort = $<HTMLSelectElement>('#sort'), own = defaultSort();
  for (const o of sort.options) { if (!o.value) o.textContent = own; else o.hidden = o.disabled = o.value === own; }
  sort.value = SORTS.includes(s) && s !== 'best' && s !== own ? s : '';
  $<HTMLSelectElement>('#time').value = S.query.get('t') || 'day';
  $<HTMLSelectElement>('#time').hidden = !(s === 'top' || s === 'controversial');
}
