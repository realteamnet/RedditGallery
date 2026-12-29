import { cfg } from '../core/cfg';

// With the sound on, only one tile is heard: the one the pointer is on, or the one held.
// Every other tile plays silently (the expanded view is not a tile and follows the setting).
export function tileLoud(tile) {
  return !cfg.muted && !!tile && (!!tile._hover || !!tile._held);
}
