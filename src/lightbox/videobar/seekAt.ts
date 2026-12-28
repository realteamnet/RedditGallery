import { lbVideo } from './lbVideo';
import { renderVc } from './renderVc';
import { dom } from '../../ui/dom';
import { clamp } from '../../util/clamp';

export function seekAt(e) {
  const v = lbVideo();
  if (!v || !(v.duration > 0) || !Number.isFinite(v.duration)) return;
  const r = dom.vseek.getBoundingClientRect();
  try { v.currentTime = clamp((e.clientX - r.left) / (r.width || 1), 0, 1) * Math.max(0, v.duration - 0.05); } catch { /* not seekable yet */ }
  renderVc();
}
