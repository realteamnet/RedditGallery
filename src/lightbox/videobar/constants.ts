import { LINE } from '../../header/sound/constants';
import { SVG } from '../../header/sound/SVG';

export const VC_ICON = {
  play: SVG('<path d="M7.5 4.5v15l12-7.5z"/>'),
  pause: SVG('<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/>'),
  full: SVG(`<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" ${LINE}/>`),
};
