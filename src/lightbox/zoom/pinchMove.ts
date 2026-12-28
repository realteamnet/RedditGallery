import { drawZoom } from './drawZoom';
import { mid } from './mid';
import { span } from './span';
import { zoomAt } from './zoomAt';
import { st } from '../../state/st';

// Not passive (it has to stop the page from scrolling), so it is attached only while two
// fingers are down: ordinary one-finger scrolling here is never held up by it.
export function pinchMove(e) {
  if (!st.pinch || e.touches.length !== 2) return;
  e.preventDefault();
  const [x, y] = mid(e);
  zoomAt(st.pinch.z * span(e) / st.pinch.d, x, y);
  if (st.zoom !== 1) { st.panX += x - st.pinch.x; st.panY += y - st.pinch.y; drawZoom(); }
  st.pinch.x = x; st.pinch.y = y;
}
