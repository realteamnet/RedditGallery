import { JUST_ON, SITE } from '../core/constants';
import { siteOn } from '../core/siteOn';
import { store } from '../core/store';
import { boot } from './boot';
import { menu } from './menu';
import { settingsPanel } from './settingsPanel';
import { ABOUT, HOME_URL, VERSION } from '../update/constants';
import { start } from './start';
import { st } from '../state/st';

export function startUp() {
  // Another copy of the script (an older edition, installed as well) already runs here.
  if (document.getElementById('wg-host') || document.getElementById('rg-host')) return;   // rg-host: editions before 2.1
  // Before 3.7 every site was on: keep the ones that have a remembered gallery page.
  if (store.get('sites', null) === null) {
    const on = {};
    for (const k of store.get('galleryPages', [])) {
      const h = String(k).split('/')[0].replace(/:\d+$/, '').replace(/^www\./i, '').toLowerCase();
      if (h.includes('.')) on[h] = true;
    }
    store.set('sites', on);
  }
  const enabled = siteOn();
  if (enabled) {
    menu('Open gallery (Alt+G)', () => start().toggle());
    menu('Check for an update now', () => start().checkUpdate(true));
  }
  // The page is reloaded so that the script starts (or is gone) cleanly and the menu shows the new state.
  menu(`${enabled ? 'Disable' : 'Enable'} on ${SITE}`, () => {
    store.set('sites', { ...store.get('sites', {}), [SITE]: !enabled });
    try {
      if (enabled) sessionStorage.removeItem(JUST_ON);
      else sessionStorage.setItem(JUST_ON, '1');
    } catch { /* ignore */ }
    location.reload();
  });
  menu('Export / import settings', settingsPanel);
  menu(`Version ${VERSION}`, () => alert(`${ABOUT}\n${HOME_URL}`));
  if (!enabled) return;
  // A tab opened in the background waits until it is looked at.
  if (!document.hidden) boot();
  else {
    const shown = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', shown); if (!st.gallery) boot(); };
    document.addEventListener('visibilitychange', shown);
  }
}
