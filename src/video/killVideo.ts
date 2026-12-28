import { st } from '../state/st';

export function killVideo(v) {
  st.live.delete(v);
  v.pause();
  v.remove();
  v.removeAttribute('src');
  v.load();
  if (v._audio) { v._audio.pause(); v._audio.removeAttribute('src'); v._audio.load(); }
  if (v._blobUrl) { URL.revokeObjectURL(v._blobUrl); v._blobUrl = null; }
}
