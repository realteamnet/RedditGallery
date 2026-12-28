import { cfg } from '../../core/cfg';
import { store } from '../../core/store';
import { renderMute } from './renderMute';
import { applyMute } from '../../video/applyMute';

export function toggleMute() {
  cfg.muted = !cfg.muted;
  if (!cfg.muted && !cfg.volume) cfg.volume = 1;
  store.set('muted', cfg.muted);
  renderMute();
  applyMute();
}
