import { lbVideo } from './lbVideo';
import { renderVc } from './renderVc';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

export function vcTick() {
  const v = lbVideo();
  renderVc();
  st.vcRaf = v && !v.paused && dom.lb.classList.contains('open') && !document.hidden ? requestAnimationFrame(vcTick) : 0;
}
