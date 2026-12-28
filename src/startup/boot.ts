import { JUST_ON, REDDIT } from '../core/constants';
import { memKey } from '../core/memKey';
import { pageMem } from '../core/pageMem';
import { store } from '../core/store';
import { fabOff } from '../plugins/sites/generic/scan/fabOff';
import { pickGrid } from '../plugins/sites/generic/scan/pickGrid';
import { scan } from '../plugins/sites/generic/scan/scan';
import { menu } from './menu';
import { start } from './start';
import { st } from '../state/st';

export function boot() {
if (REDDIT) { start(); return; }
let justOn = false;
try { justOn = sessionStorage.getItem(JUST_ON) === '1'; sessionStorage.removeItem(JUST_ON); } catch { /* ignore */ }

menu('Show / hide the Gallery button on this site', () => {
  const list = store.get('fabOff', []).filter((h) => h !== location.host);
  if (!fabOff()) list.push(location.host);
  store.set('fabOff', list);
  st.gallery?.syncFab();
});
if (!document.body || !/html/i.test(document.contentType || 'html')) return;
// A remembered page: main opens it. Just switched on: show the button at once, grid or not.
if (pageMem.has(memKey()) || justOn) { start(); return; }

document.addEventListener('keydown', (e) => {
  if (st.gallery || !(e.altKey && e.code === 'KeyG')) return;   // once it runs, the gallery has its own listener
  e.preventDefault();
  start().toggle();
}, true);

// The corner button appears by itself only where the page has a media grid.
const look = () => {
  if (st.gallery || fabOff()) return;
  const found = scan(document, location.href, true);
  if (found.top >= 6 && pickGrid(found).length >= 8) start();
};
if (window.requestIdleCallback) requestIdleCallback(look, { timeout: 2000 });
  else setTimeout(look, 0);
setTimeout(look, 4000);                            // lazy pages fill in late
addEventListener('popstate', () => setTimeout(look, 1500));
}
