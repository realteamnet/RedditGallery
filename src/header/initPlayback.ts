import { cfg } from '../core/cfg';
import { store } from '../core/store';
import { renderBar } from './renderBar';
import { restartGalleryTimer } from '../tiles/restartGalleryTimer';
import { syncAutoplay } from '../tiles/syncAutoplay';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';
import { clamp } from '../util/clamp';

export function initPlayback() {
  $<HTMLInputElement>('#autoall').checked = cfg.autoplayAll;
  $<HTMLInputElement>('#autoall').onchange = (e) => {
    cfg.autoplayAll = (e.target as HTMLInputElement).checked;
    store.set('autoplayAll', cfg.autoplayAll);
    syncAutoplay();
  };
  $<HTMLInputElement>('#gauto').checked = cfg.galleryAuto;
  for (let ms = 1000; ms <= 10000; ms += 100) dom.gmsSel.append(new Option((ms / 1000).toFixed(1) + ' s', String(ms)));
  cfg.galleryMs = clamp(Math.round(cfg.galleryMs / 100) * 100, 1000, 10000);
  dom.gmsSel.value = String(cfg.galleryMs);
  $<HTMLInputElement>('#gauto').onchange = (e) => {
    cfg.galleryAuto = (e.target as HTMLInputElement).checked;
    store.set('galleryAuto', cfg.galleryAuto);
    restartGalleryTimer();
  };
  dom.gmsSel.onchange = () => {
    cfg.galleryMs = +dom.gmsSel.value;
    store.set('galleryMs', cfg.galleryMs);
    restartGalleryTimer();
  };
  renderBar();
  $<HTMLButtonElement>('#barToggle').onclick = () => {
    cfg.barUp = !cfg.barUp;
    store.set('barUp', cfg.barUp);
    renderBar();
  };
  // A double click on the header itself (not on one of its controls) does the same.
  $('header').addEventListener('dblclick', (e) => {
    if ((e.target as HTMLElement).closest('button,a,input,select,textarea,label')) return;
    getSelection()?.removeAllRanges();                // the double click selected a word
    $<HTMLButtonElement>('#barToggle').click();
  });
}
