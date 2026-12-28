import { cfg } from '../core/cfg';
import { store } from '../core/store';
import { PACE_MAX, PACE_MIN } from './constants';
import { renderBar } from './renderBar';
import { setPace } from './setPace';
import { restartGalleryTimer } from '../tiles/restartGalleryTimer';
import { syncAutoplay } from '../tiles/syncAutoplay';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';

export function initPlayback() {
  $<HTMLInputElement>('#autoall').checked = cfg.autoplayAll;
  $<HTMLInputElement>('#autoall').onchange = (e) => {
    cfg.autoplayAll = (e.target as HTMLInputElement).checked;
    store.set('autoplayAll', cfg.autoplayAll);
    syncAutoplay();
  };
  $<HTMLInputElement>('#gauto').checked = cfg.galleryAuto;
  setPace(+cfg.galleryMs || 1333, false);
  $<HTMLInputElement>('#gauto').onchange = (e) => {
    cfg.galleryAuto = (e.target as HTMLInputElement).checked;
    store.set('galleryAuto', cfg.galleryAuto);
    restartGalleryTimer();
  };
  dom.gmsSel.onchange = () => {
    if (dom.gmsSel.value !== 'custom') { setPace(+dom.gmsSel.value); return; }
    // A number typed in: seconds, with a point or a comma. Anything else leaves the pace as it was.
    const typed = parseFloat((prompt('Seconds between pictures (' + PACE_MIN / 1000 + ' to ' + PACE_MAX / 1000 + ')', String(cfg.galleryMs / 1000)) || '').replace(',', '.'));
    setPace(typed > 0 ? typed * 1000 : cfg.galleryMs);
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
