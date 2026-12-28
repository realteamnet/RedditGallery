import { pageKey } from '../core/pageKey';
import { tabFocus } from '../core/tabFocus';
import { coverPage } from './coverPage';
import { pushGuard } from './pushGuard';
import { siteSound } from './siteSound';
import { syncFab } from './syncFab';
import { layoutCols } from '../grid/layoutCols';
import { startScroll } from '../header/autoscroll/startScroll';
import { maybeFill } from '../loading/maybeFill';
import { reset } from '../loading/reset';
import { sourceFromLocation } from '../plugins/sites/reddit/source/sourceFromLocation';
import { S } from '../state/S';
import { dom } from '../ui/dom';
import { checkUpdate } from '../update/checkUpdate';
import { trail } from '../util/trail';

export function openGallery(force = false) {
  trail.here();
  siteSound();
  dom.app.classList.add('open');
  syncFab();
  checkUpdate();
  startScroll();
  document.documentElement.style.overflow = 'hidden';
  coverPage(true);
  pushGuard();
  if (force || S.href !== pageKey()) {
    S.href = pageKey();
    const s = sourceFromLocation();
    S.path = s.path;
    S.query = s.query;
    reset();
    S.restore = tabFocus.get(pageKey());   // reset() clears state, so ask after it
    S.restoreTries = 0;
  } else {
    layoutCols();
    maybeFill(false);
  }
}
