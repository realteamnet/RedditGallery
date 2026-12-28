import { st } from '../state/st';
import { redgifsClip } from './redgifsClip';
import { redgifsFile } from './redgifsFile';
import { soundChanged } from './soundChanged';
import { swapSrc } from './swapSrc';

export function upgradeRedgifs(v) {
  const item = v._item;
  if (v._rg || !item.redgifs) return;
  v._rg = true;
  redgifsClip(item.redgifs).then(async (c) => {
    item.sound = c.sound;
    soundChanged(item);
    if (v._small && !c.sound) return;                // a silent tile gains nothing from the download
    const url = v._small ? c.sd : c.hd;
    if (!url || !st.live.has(v)) return;
    const blob = await redgifsFile(url);
    if (!st.live.has(v)) return;
    v._blobUrl = URL.createObjectURL(blob);
    swapSrc(v, v._blobUrl);
  }).catch(() => { v._rg = false; });
}
