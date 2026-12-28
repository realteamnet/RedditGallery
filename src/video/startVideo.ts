import { st } from '../state/st';

export function startVideo(v) {
  v.play().catch((e) => {
    if (!st.live.has(v) || (e && e.name !== 'NotAllowedError')) return;   // removed while starting, or the file failed: not a sound matter
    v._refused = true;                              // not the user's doing: must not become the setting
    v.muted = true;                                 // browser refused unmuted autoplay
    v.play().catch(() => {});
  });
}
