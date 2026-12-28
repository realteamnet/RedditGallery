import { drawZoom } from './drawZoom';
import { media } from './media';
import { resetZoom } from './resetZoom';
import { st } from '../../state/st';
import { clamp } from '../../util/clamp';

// Keeps the point under the pointer still: it moves by (1 - new/old) of its distance from the corner.
export function zoomAt(z, cx, cy) {
  const m = media();
  z = clamp(z, 1, 10);
  if (!m || z === 1) { resetZoom(); return; }
  const r = m.getBoundingClientRect();
  const k = 1 - z / st.zoom;
  st.panX += (cx - r.left) * k;
  st.panY += (cy - r.top) * k;
  st.zoom = z;
  drawZoom();
}
