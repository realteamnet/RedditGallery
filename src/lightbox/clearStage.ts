import { resetZoom } from './zoom/resetZoom';
import { st } from '../state/st';
import { dom } from '../ui/dom';
import { killVideo } from '../video/killVideo';

export function clearStage() {
  dom.stage.querySelectorAll('video').forEach(killVideo);   // also stops companion audio
  st.navWatch.disconnect();
  st.navWatch.observe(dom.stage);
  dom.stage.replaceChildren();
  dom.stage.classList.remove('sliding');                 // its animation was cut short
  resetZoom();
}
