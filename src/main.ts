import { HANDOFF } from './core/constants';
import { pageKey } from './core/pageKey';
import { store } from './core/store';
import { tabPages } from './core/tabPages';
import { initFab } from './fab/initFab';
import { initKeys } from './gallery/initKeys';
import { navCheck } from './gallery/navCheck';
import { navWatchStart } from './gallery/navWatchStart';
import { onGuard } from './gallery/onGuard';
import { openGallery } from './gallery/openGallery';
import { pushGuard } from './gallery/pushGuard';
import { syncFab } from './gallery/syncFab';
import { toggle } from './gallery/toggle';
import { wantGallery } from './gallery/wantGallery';
import { initGridEvents } from './grid/initGridEvents';
import { initAutoscroll } from './header/autoscroll/initAutoscroll';
import { initHeaderButtons } from './header/initHeaderButtons';
import { initOptions } from './header/initOptions';
import { initPlayback } from './header/initPlayback';
import { renderFeeds } from './header/renderFeeds';
import { initOptionIcons } from './header/sound/initOptionIcons';
import { initSound } from './header/sound/initSound';
import { initLightbox } from './lightbox/initLightbox';
import { applyFit } from './lightbox/toolbar/applyFit';
import { initToolbar } from './lightbox/toolbar/initToolbar';
import { renderToolbar } from './lightbox/toolbar/renderToolbar';
import { initTouch } from './lightbox/touch/initTouch';
import { initVideoBar } from './lightbox/videobar/initVideoBar';
import { initZoom } from './lightbox/zoom/initZoom';
import { pickSite } from './plugins/sites/pickSite';
import { renderActions } from './plugins/sites/reddit/actions/renderActions';
import { initComments } from './plugins/sites/reddit/comments/initComments';
import { initReport } from './plugins/sites/reddit/report/initReport';
import { st } from './state/st';
import { initTiles } from './tiles/initTiles';
import { restartGalleryTimer } from './tiles/restartGalleryTimer';
import { buildDom } from './ui/buildDom';
import { collectDom } from './ui/collectDom';
import { dom } from './ui/dom';
import { $ } from './ui/select';
import { checkUpdate } from './update/checkUpdate';
import { ABOUT, VERSION } from './update/constants';
import { newerThan } from './update/newerThan';
import { offerUpdate } from './update/offerUpdate';
import { openUpdate } from './update/openUpdate';

// The gallery. Runs once, the first time it is needed on a page; before that the script
// adds nothing to the page. The order of the steps below is the order the code used to
// have inside one function, and some steps depend on it.
export function main() {
  buildDom();
  collectDom();
  initTiles();
  initOptions();
  initOptionIcons();
  initSound();
  initPlayback();
  initAutoscroll();
  initHeaderButtons();
  initFab();
  initGridEvents();
  initLightbox();
  initToolbar();
  initVideoBar();
  initZoom();
  initTouch();
  initKeys();
  initComments();
  initReport();
  st.site = pickSite();
  dom.app.classList.add(st.site.cls);
  // Menu commands + remembered pages (Reddit navigates without reloads)
  renderFeeds();
  applyFit();
  renderToolbar();
  renderActions();
  restartGalleryTimer();
  $<HTMLButtonElement>('#update').onclick = openUpdate;
  $('#ver').textContent = 'v' + VERSION;
  $('#ver').title = 'Check for a newer version now';
  $('#ver').onclick = () => checkUpdate(true);
  $('.brand').title = ABOUT;
  if (newerThan(store.get('newVersion', ''), VERSION)) offerUpdate(store.get('newVersion', ''));
  checkUpdate();   // at most one request per 15 minutes
  // Opened in a new tab from the gallery: adopt gallery mode for this page, then tidy the URL.
  if (location.hash === HANDOFF) {
    tabPages.add(pageKey());
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* ignore */ }
  }
  // Reddit navigates without reloading, so watch for URL changes (including Back/Forward).
  st.lastHref = location.href;
  st.lastKey = pageKey();
  navWatchStart();
  addEventListener('popstate', () => {               // Back/Forward: no need to wait for the poll
    // One step back from an open gallery is still the same page: stay in the gallery.
    // A jump to another page (history menu) is a real navigation and goes through navCheck.
    if (dom.app.classList.contains('open') && !onGuard() && pageKey() === st.guardKey) pushGuard();
    else navCheck();
  });
  st.site.start();
  if (wantGallery()) openGallery(true);
  return { toggle, checkUpdate, syncFab };
}
