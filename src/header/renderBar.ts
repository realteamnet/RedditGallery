import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';

// The whole header folds away to leave the grid more room.
export function renderBar() {
  dom.app.classList.toggle('bar-up', cfg.barUp);
  const b = $<HTMLButtonElement>('#barToggle');
  b.title = cfg.barUp ? 'Show the options (or double-click the bar)' : 'Hide the options (or double-click the bar)';
  b.setAttribute('aria-expanded', String(!cfg.barUp));
}
