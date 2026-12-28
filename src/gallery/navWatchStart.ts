import { navCheck } from './navCheck';
import { st } from '../state/st';

export function navWatchStart() {
  if (st.navTimer || document.hidden) return;
  navCheck();                                       // whatever happened while the tab was away
  st.navTimer = setInterval(navCheck, 600);
}
