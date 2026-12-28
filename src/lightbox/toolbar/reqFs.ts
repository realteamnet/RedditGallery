import { dom } from '../../ui/dom';

export function reqFs() {
  return (dom.lb.requestFullscreen || dom.lb.webkitRequestFullscreen)?.call(dom.lb);
}
