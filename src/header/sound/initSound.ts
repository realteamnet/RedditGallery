import { cfg } from '../../core/cfg';
import { lbMute } from './lbMute';
import { noSound } from './noSound';
import { saveSound } from './saveSound';
import { setVolume } from './setVolume';
import { showVol } from './showVol';
import { toggleMute } from './toggleMute';
import { volAt } from './volAt';
import { volDrop } from './volDrop';
import { volEnd } from './volEnd';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';
import { $ } from '../../ui/select';

export function initSound() {
  $<HTMLButtonElement>('#mute').onclick = toggleMute;
  dom.tbMute.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    st.volTouch = e.pointerType !== 'mouse';
    if (noSound()) return;
    st.volHold = { y: e.clientY, v: cfg.muted ? 0 : cfg.volume, open: false };
    st.volHold.timer = setTimeout(() => { if (st.volHold) { st.volHold.open = true; showVol(true); } }, 350);
    try { dom.tbMute.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
  });
  dom.tbMute.addEventListener('pointermove', (e) => {
    if (!st.volHold) return;
    const dy = st.volHold.y - e.clientY;
    if (!st.volHold.open && Math.abs(dy) > 8) { clearTimeout(st.volHold.timer); st.volHold.open = true; showVol(true); }
    if (st.volHold.open) setVolume(st.volHold.v + dy / 110);        // the track is 110px high
  });
  dom.tbMute.addEventListener('pointerup', volDrop);
  dom.tbMute.addEventListener('pointercancel', volDrop);
  dom.tbMute.onclick = () => {
    if (st.volSkip) { st.volSkip = false; return; }
    if (st.volTouch && dom.volPop.hidden && !noSound()) showVol(true);
    else lbMute();
  };
  dom.tbMute.addEventListener('wheel', (e) => {
    e.preventDefault();
    e.stopPropagation();                              // not a step to the next item
    if (noSound()) return;
    setVolume((cfg.muted ? 0 : cfg.volume) - Math.sign(e.deltaY) * 0.05);
    saveSound();
  }, { passive: false });
  dom.volPop.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    st.volDrag = true;
    try { dom.volPop.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
    volAt(e);
  });
  dom.volPop.addEventListener('pointermove', (e) => { if (st.volDrag) volAt(e); });
  dom.volPop.addEventListener('pointerup', volEnd);
  dom.volPop.addEventListener('pointercancel', volEnd);
  dom.volPop.addEventListener('click', (e) => e.stopPropagation());
  dom.root.addEventListener('pointerdown', (e) => {
    if (!dom.volPop.hidden && !e.composedPath().includes(dom.volPop.parentNode)) showVol(false);
  }, true);
}
