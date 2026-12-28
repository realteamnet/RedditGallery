import { durOf } from './durOf';
import { lbVideo } from './lbVideo';
import { dom } from '../../ui/dom';

export function renderBuf() {
  const v = lbVideo();
  if (!v) return;
  const d = durOf(v);
  let buf = 0;
  try { for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5) buf = Math.max(buf, v.buffered.end(i)); } catch { /* not readable yet */ }
  dom.vbuf.style.transform = `scaleX(${d ? Math.min(1, buf / d) : 0})`;
}
