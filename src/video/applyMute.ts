import { tileLoud } from '../tiles/tileLoud';
import { cfg } from '../core/cfg';
import { st } from '../state/st';
import { upgradeRedgifs } from './upgradeRedgifs';

export function applyMute() {
  return st.live.forEach((v) => {
  v._refused = false;
  v.muted = v._small ? !tileLoud(v.closest('.tile')) : cfg.muted;   // of the tiles, only the one in focus is heard
  v.volume = cfg.volume;
  if (!v.muted && v._item?.redgifs) upgradeRedgifs(v);   // a muted tile kept Reddit's silent preview
});
}
