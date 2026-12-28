import { dom } from '../ui/dom';
import { clamp } from '../util/clamp';

// The older rule for auto: one column per 230px of width, 1 to 8. With `odd`, an even
// count above two becomes the odd one below it (1, 2, 3, 5, 7: the rule of 0.1.2-0.1.8).
// Still the rule on a phone; kept whole so it can be switched back to.
export function colCountByWidth(odd = false) {
  const n = clamp(Math.round(dom.scroller.clientWidth / 230), 1, 8);
  return odd && n > 2 && n % 2 === 0 ? n - 1 : n;
}
