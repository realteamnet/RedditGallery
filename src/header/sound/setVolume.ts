import { cfg } from '../../core/cfg';
import { renderMute } from './renderMute';
import { clamp } from '../../util/clamp';
import { applyMute } from '../../video/applyMute';

export function setVolume(x) {
  const v = Math.round(clamp(x, 0, 1) * 100) / 100;
  if (v > 0) cfg.volume = v;                       // muting by dragging to the bottom keeps the last level
  cfg.muted = v === 0;
  renderMute();
  applyMute();
}
