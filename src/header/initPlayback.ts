import { cfg } from '../core/cfg';
import { store } from '../core/store';
import { PACES } from './constants';
import { fillPace } from './fillPace';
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
  // A combo box: the steps are offered in a list, any number of seconds can be typed.
  $('#gmsList').append(...PACES.map((p) => new Option(p.text)));
  dom.gmsSel.onchange = () => {
    const text = dom.gmsSel.value.trim().replace(',', '.').replace(/\s*s$/i, '');
    const step = PACES.find((p) => p.text === text || +p.text === +text), typed = parseFloat(text);
    setPace(step ? step.ms : typed > 0 ? typed * 1000 : cfg.galleryMs);     // not a number: as it was
    dom.gmsSel.blur();
  };
  // The list only offers what matches the text in the box, so the box is emptied while it
  // has the focus (the value stays visible as the placeholder) and filled again after.
  dom.gmsSel.onfocus = () => { dom.gmsSel.value = ''; };
  dom.gmsSel.onblur = () => fillPace();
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
