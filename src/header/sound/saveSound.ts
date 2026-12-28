import { cfg } from '../../core/cfg';
import { store } from '../../core/store';

// Volume. One value for every video; 0 is the same as muted. Stored when a gesture ends,
// not on every step of a drag.
export function saveSound() { store.set('volume', cfg.volume); }
