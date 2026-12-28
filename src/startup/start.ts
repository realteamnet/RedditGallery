import { main } from '../main';
import { st } from '../state/st';

export function start() {
  return st.gallery || (st.gallery = main());
}
