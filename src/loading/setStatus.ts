import { dom } from '../ui/dom';

// Loading
export function setStatus(msg: string, err = false) {
  dom.statusEl.textContent = msg;
  dom.statusEl.classList.toggle('err', !!err);
}
