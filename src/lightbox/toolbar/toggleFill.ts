import { cfg } from '../../core/cfg';
import { store } from '../../core/store';
import { applyFit } from './applyFit';
import { renderToolbar } from './renderToolbar';
import { st } from '../../state/st';

export function toggleFill() {
  if (cfg.fit !== 'fill') st.lastFit = cfg.fit;
  cfg.fit = cfg.fit === 'fill' ? st.lastFit : 'fill';
  store.set('fit', cfg.fit);
  renderToolbar();
  applyFit();
}
