import { renderBuf } from './renderBuf';
import { vcTick } from './vcTick';
import { st } from '../../state/st';

// From media events (a few a second at most): the buffer mark, and (re)start the frame loop.
export function vcLoop() {
  cancelAnimationFrame(st.vcRaf);
  renderBuf();
  vcTick();
}
