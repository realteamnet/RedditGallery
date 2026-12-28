import { cfg } from '../../core/cfg';
import { store } from '../../core/store';
import { applyFit } from './applyFit';
import { renderToolbar } from './renderToolbar';

// Fit the screen <-> fit the width (the toolbar button, and Z).
export function toggleFit() {
  cfg.fit = cfg.fit === 'width' ? 'contain' : 'width';
  store.set('fit', cfg.fit);
  renderToolbar();
  applyFit();
}
