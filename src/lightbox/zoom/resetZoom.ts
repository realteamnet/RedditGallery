import { drawZoom } from './drawZoom';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

export function resetZoom() {
  st.zoom = 1; st.panX = 0; st.panY = 0; st.drag = null;
  dom.stage.classList.remove('panning');
  drawZoom();
}
