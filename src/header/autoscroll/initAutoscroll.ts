import { cfg } from '../../core/cfg';
import { store } from '../../core/store';
import { SPEEDS_PX } from './constants';
import { holdOff } from './holdOff';
import { holdOn } from './holdOn';
import { startScroll } from './startScroll';
import { dom } from '../../ui/dom';
import { $ } from '../../ui/select';

export function initAutoscroll() {
  if (!SPEEDS_PX.includes(cfg.scrollSpeed)) cfg.scrollSpeed = 60;
  dom.app.addEventListener('pointerdown', holdOn);
  dom.app.addEventListener('touchstart', holdOn, { passive: true });
  for (const ev of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur']) {
    window.addEventListener(ev, holdOff);
  }
  $<HTMLInputElement>('#ascroll').checked = cfg.autoScroll;
  $<HTMLSelectElement>('#aspeed').value = String(cfg.scrollSpeed);
  $<HTMLInputElement>('#ascroll').onchange = (e) => {
    cfg.autoScroll = (e.target as HTMLInputElement).checked;
    store.set('autoScroll', cfg.autoScroll);
    startScroll();
  };
  $<HTMLSelectElement>('#aspeed').onchange = (e) => {
    cfg.scrollSpeed = +(e.target as HTMLSelectElement).value;
    store.set('scrollSpeed', cfg.scrollSpeed);
    (e.target as HTMLElement).blur();
  };
}
