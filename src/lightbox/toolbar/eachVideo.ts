import { dom } from '../../ui/dom';

export function eachVideo(fn) {
  return dom.stage.querySelectorAll('video').forEach(fn);
}
