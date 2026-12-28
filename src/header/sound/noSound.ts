import { S } from '../../state/S';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

// The lightbox shows a video that is known to be silent: there is nothing to unmute.
export function noSound() {
  const it = dom.lb.classList.contains('open') && S.slides[st.lbIdx]?.item;
  return !!it && it.type === 'video' && it.sound === false;
}
