import { cfg } from '../core/cfg';
import { sourceString } from '../plugins/sites/reddit/source/sourceString';
import { st } from '../state/st';
import { $ } from '../ui/select';

// The page label and the saved feeds are one menu: its first entry is the page the gallery
// is on, the rest are the saved feeds. A saved feed that is this page is the one selected.
export function renderFeeds(selected = '') {
  const sel = $<HTMLSelectElement>('#feeds'), here = st.site?.where?.().text || 'This page', src = sourceString();
  const names = Object.keys(cfg.feeds).sort((a, b) => a.localeCompare(b));
  sel.replaceChildren(new Option(here, ''), ...names.map((name) => new Option(name, name)));
  sel.value = selected || names.find((n) => cfg.feeds[n] === src) || '';
}
