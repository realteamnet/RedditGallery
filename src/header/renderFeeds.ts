import { cfg } from '../core/cfg';
import { $ } from '../ui/select';

export function renderFeeds(selected = '') {
  const sel = $<HTMLSelectElement>('#feeds');
  sel.replaceChildren(new Option('Go to a saved feed…', ''));
  Object.keys(cfg.feeds).sort((a, b) => a.localeCompare(b)).forEach((name) => sel.append(new Option(name, name)));
  sel.value = selected;
}
