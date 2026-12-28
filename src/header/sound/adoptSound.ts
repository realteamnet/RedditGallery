import { cfg } from '../../core/cfg';
import { renderMute } from './renderMute';
import { saveSound } from './saveSound';
import { clamp } from '../../util/clamp';
import { applyMute } from '../../video/applyMute';

// Sound state coming from outside the gallery's own buttons: the site's own players (site.sound).
export function adoptSound(muted, volume) {
  volume = clamp(Number(volume) || 0, 0, 1);
  if (muted === cfg.muted && Math.abs(volume - cfg.volume) < 0.005) return;
  cfg.muted = !!muted;
  if (volume > 0) cfg.volume = volume;
  saveSound();
  renderMute();
  applyMute();
}
