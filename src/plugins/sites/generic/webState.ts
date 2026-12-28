import { S } from '../../../state/S';
import { st } from '../../../state/st';

export function webState() {
  return (st.G && st.G.gen === S.gen ? st.G : (st.G = {
  gen: S.gen, done: new WeakSet(), sigs: new Set(), noGrow: 0, next: undefined, visited: new Set([location.href.split('#')[0]]),
}));
}
