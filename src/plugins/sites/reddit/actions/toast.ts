import { st } from '../../../../state/st';
import { dom } from '../../../../ui/dom';

export function toast(msg) {
  dom.toastEl.textContent = msg;
  dom.toastEl.classList.add('show');
  clearTimeout(st.toastTimer);
  st.toastTimer = setTimeout(() => dom.toastEl.classList.remove('show'), 2600);
}
