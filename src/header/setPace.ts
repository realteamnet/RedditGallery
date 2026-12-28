import { PACES, PACE_MAX, PACE_MIN } from './constants';
import { fillPace } from './fillPace';
import { cfg } from '../core/cfg';
import { store } from '../core/store';
import { restartGalleryTimer } from '../tiles/restartGalleryTimer';
import { clamp } from '../util/clamp';

// Any number of milliseconds within the limits; one that is (nearly) a fixed step becomes that step.
export function setPace(ms, save = true) {
  ms = clamp(Math.round(ms), PACE_MIN, PACE_MAX);
  cfg.galleryMs = PACES.find((p) => Math.abs(p.ms - ms) <= 50)?.ms ?? ms;
  if (save) store.set('galleryMs', cfg.galleryMs);
  fillPace();
  restartGalleryTimer();
}
