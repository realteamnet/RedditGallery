import { st } from '../state/st';
import { soundChanged } from './soundChanged';

// Plain MP4s (Imgur and the like): ask the browser whether it found an audio track.
export function watchSound(v, item) {
  const check = () => {
    if (item.sound !== undefined || !st.live.has(v)) return true;
    let s;
    if (typeof v.mozHasAudio === 'boolean') s = v.mozHasAudio;                       // Firefox
    else if (v.audioTracks && 'length' in v.audioTracks) s = v.audioTracks.length > 0;   // Safari
    else if (typeof v.webkitAudioDecodedByteCount === 'number' && v.currentTime > 1) s = v.webkitAudioDecodedByteCount > 0;   // Chrome
    if (s === undefined) return false;
    item.sound = s;
    soundChanged(item);
    return true;
  };
  const on = () => { if (check()) { v.removeEventListener('loadeddata', on); v.removeEventListener('timeupdate', on); } };
  v.addEventListener('loadeddata', on);
  v.addEventListener('timeupdate', on);
}
