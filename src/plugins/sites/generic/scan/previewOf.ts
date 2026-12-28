import { abs } from './abs';
import { VID_EXT } from './constants';

// Video sites show a still that plays a short clip on hover; the clip's address sits in a
// data attribute of the picture, its link or the card around them.
export function previewOf(n, a, base) {
  const stop = a ? a.parentElement : null;
  for (let p = n, i = 0; p && p.nodeType === 1 && i < 4; p = p.parentElement, i++) {
    for (const at of p.attributes) if (at.name.startsWith('data-') && VID_EXT.test(at.value)) return abs(at.value, base);
    if (p === stop) break;
  }
  return '';
}
