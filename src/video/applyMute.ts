import { cfg } from '../core/cfg';
import { st } from '../state/st';
import { upgradeRedgifs } from './upgradeRedgifs';

export function applyMute() {
  return st.live.forEach((v) => {
  v._refused = false;
  v.muted = cfg.muted;
  v.volume = cfg.volume;
  if (!cfg.muted && v._item?.redgifs) upgradeRedgifs(v);   // a muted tile kept Reddit's silent preview
});
}
