import { dom } from '../ui/dom';

/* ---- visibility tracking: only tiles at least partly on screen play ---- */
export function active() {
  return dom.app.classList.contains('open') && !dom.lb.classList.contains('open') && !document.hidden;
}
