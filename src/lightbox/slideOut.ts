import { dom } from '../ui/dom';
import { killVideo } from '../video/killVideo';

// The outgoing item stays on stage as a paused ghost while it slides away, then goes.
export function slideOut(old, dir) {
  const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = old;
  old.remove();                                     // keep clearStage from killing it now
  if (old.tagName === 'VIDEO') old.pause();         // its companion audio follows the pause
  old.classList.remove('in-next', 'in-prev');
  old.classList.add('ghost', dir > 0 ? 'out-next' : 'out-prev');
  Object.assign(old.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' });
  return () => {
    dom.stage.append(old);
    setTimeout(() => (old.tagName === 'VIDEO' ? killVideo(old) : old.remove()), 300);
  };
}
