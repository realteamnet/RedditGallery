import { inFs } from './inFs';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

export function wake() {
  dom.lb.classList.remove('idle');
  clearTimeout(st.idleTimer);
  if (!inFs() || !dom.lb.classList.contains('open')) return;
  st.idleTimer = setTimeout(() => {
    if (dom.tb.matches(':hover') || dom.vc.matches(':hover') || !dom.reportBox.hidden) return;
    dom.lb.classList.add('idle');
  }, 2500);
}
