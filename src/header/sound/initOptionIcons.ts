import { setHTML } from '../../core/setHTML';
import { OPT_ICON } from './constants';
import { $ } from '../../ui/select';
import { el } from '../../util/el';

export function initOptionIcons() {
  for (const [id, svg] of Object.entries(OPT_ICON)) {
    const n = $('#' + id), ic = el('span', 'ic');
    setHTML(ic, svg);
    if (n.tagName === 'BUTTON') n.append(ic); else n.closest('.chip').prepend(ic);
  }
}
