import { cfg } from '../../core/cfg';
import { placeNav } from '../placeNav';
import { resetZoom } from '../zoom/resetZoom';
import { dom } from '../../ui/dom';

export function applyFit() {
  dom.stage.className = 'stage fit-' + cfg.fit;
  dom.stage.scrollTop = 0;
  dom.stage.scrollLeft = 0;
  resetZoom();
  placeNav();
}
