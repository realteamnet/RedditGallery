import { setHTML } from '../../core/setHTML';
import { toggleFullscreen } from '../toolbar/toggleFullscreen';
import { VC_ICON } from './constants';
import { seekAt } from './seekAt';
import { togglePlay } from './togglePlay';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';
import { $ } from '../../ui/select';

export function initVideoBar() {
  setHTML($<HTMLButtonElement>('#vcFull'), VC_ICON.full);
  $<HTMLButtonElement>('#vcPlay').onclick = togglePlay;
  $<HTMLButtonElement>('#vcFull').onclick = toggleFullscreen;
  dom.vseek.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    st.vcDrag = true;
    try { dom.vseek.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
    seekAt(e);
  });
  dom.vseek.addEventListener('pointermove', (e) => { if (st.vcDrag) seekAt(e); });
  for (const ev of ['pointerup', 'pointercancel']) dom.vseek.addEventListener(ev, () => { st.vcDrag = false; });
}
