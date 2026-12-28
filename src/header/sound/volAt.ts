import { setVolume } from './setVolume';
import { $ } from '../../ui/select';

// The open slider itself: press or drag on it.
export function volAt(e) { const r = $('.vtrack').getBoundingClientRect(); setVolume((r.bottom - e.clientY) / (r.height || 1)); }
