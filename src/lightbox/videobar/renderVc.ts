import { setHTML } from '../../core/setHTML';
import { clock } from './clock';
import { VC_ICON } from './constants';
import { durOf } from './durOf';
import { lbVideo } from './lbVideo';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

export function renderVc() {
  const v = lbVideo();
  if (!v) return;
  const d = durOf(v), paused = v.paused || v.ended;
  if (st.vcShown !== paused) {
    st.vcShown = paused;
    setHTML(dom.vcPlay, paused ? VC_ICON.play : VC_ICON.pause);
    dom.vcPlay.title = (paused ? 'Play' : 'Pause') + ' (Space, or click the video)';
  }
  if (!st.seekW) st.seekW = dom.vseek.offsetWidth;
  const px = d ? Math.round(Math.min(1, v.currentTime / d) * st.seekW) : 0;
  if (px !== st.seekPx) {
    st.seekPx = px;
    dom.vpos.style.transform = `scaleX(${st.seekW ? px / st.seekW : 0})`;
    dom.vknob.style.transform = `translateX(${px}px)`;
  }
  const now = v.currentTime | 0, dur = d | 0;
  if (now !== st.nowS) { st.nowS = now; dom.vcNow.textContent = clock(now); }
  if (dur !== st.durS) { st.durS = dur; dom.vcDur.textContent = clock(dur); }
}
