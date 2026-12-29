import { NARROW_COL, WIDE_COL } from './constants';
import { dom } from '../ui/dom';
import { clamp } from '../util/clamp';

// Auto by width. Under 700px (a phone, a narrow window): one column per 230px. From there
// up: one per 300px and never fewer than the 3 a 700px window has, so the count only ever
// goes up with the width: 3, 4 from 1050px, 5 from 1350, 6 from 1650, 7 from 1950, 8 from
// 2250. Nothing here guesses the kind of device; only the width of the gallery counts.
// With `odd`, an even count above two becomes the odd one below it (the rule of 0.1.2-0.1.8).
export function colCountByWidth(odd = false) {
  const w = dom.scroller.clientWidth;
  const n = w < 700 ? clamp(Math.round(w / NARROW_COL), 1, 3) : clamp(Math.round(w / WIDE_COL), 3, 8);
  return odd && n > 2 && n % 2 === 0 ? n - 1 : n;
}
