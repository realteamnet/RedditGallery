import { lbVideo } from './lbVideo';
import { startVideo } from '../../video/startVideo';

export function togglePlay() {
  const v = lbVideo();
  if (!v) return;
  if (v.paused || v.ended) startVideo(v); else v.pause();
}
