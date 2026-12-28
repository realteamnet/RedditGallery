import { cfg } from '../../core/cfg';
import { store } from '../../core/store';
import { applyFit } from './applyFit';
import { FITS, SPEEDS } from './constants';
import { eachVideo } from './eachVideo';
import { fsChanged } from './fsChanged';
import { renderToolbar } from './renderToolbar';
import { wake } from './wake';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';
import { $ } from '../../ui/select';

export function initToolbar() {
  if (!FITS.includes(cfg.fit)) cfg.fit = 'contain';
  if (!SPEEDS.includes(cfg.speed)) cfg.speed = 1;
  // Z flips between filling the screen and whichever mode you were on before.
  st.lastFit = cfg.fit === 'fill' ? 'contain' : cfg.fit;
  $<HTMLSelectElement>('#tbFit').onchange = (e) => { cfg.fit = (e.target as HTMLSelectElement).value; store.set('fit', cfg.fit); applyFit(); (e.target as HTMLElement).blur(); };
  $<HTMLSelectElement>('#tbSpeed').onchange = (e) => {
    cfg.speed = +(e.target as HTMLSelectElement).value;
    store.set('speed', cfg.speed);
    eachVideo((v) => { v.defaultPlaybackRate = v.playbackRate = cfg.speed; });
    (e.target as HTMLElement).blur();
  };
  $<HTMLButtonElement>('#tbLoop').onclick = () => {
    cfg.loop = !cfg.loop;
    store.set('loop', cfg.loop);
    renderToolbar();
    eachVideo((v) => { v.loop = cfg.loop; });
  };
  $<HTMLButtonElement>('#tbCaption').onclick = () => { cfg.caption = !cfg.caption; store.set('caption', cfg.caption); renderToolbar(); };
  dom.lb.addEventListener('mousemove', wake);
  dom.lb.addEventListener('touchstart', wake, { passive: true });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => document.addEventListener(ev, () => { fsChanged(); wake(); }));
}
