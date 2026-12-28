import { store } from '../core/store';
import { toast } from '../plugins/sites/reddit/actions/toast';
import { CHECK_MS, UPDATE_URL, VERSION } from './constants';
import { metaKey } from './metaKey';
import { newerThan } from './newerThan';
import { offerUpdate } from './offerUpdate';

// A check that was asked for (menu command, click on the version) says what it found.
export function checkUpdate(force = false) {
  const tell = (msg) => { if (force) toast(msg); };
  if (!UPDATE_URL || typeof GM_xmlhttpRequest !== 'function') { tell('This copy cannot check for updates'); return; }
  const now = Date.now();
  if (!force && now - store.get('lastCheck', 0) < CHECK_MS) return;
  store.set('lastCheck', now);
  tell('Checking for a newer version…');
  const failed = () => tell('Could not reach the update server');
  try {
    GM_xmlhttpRequest({
      method: 'GET',
      url: UPDATE_URL + '?t=' + now,
      headers: { 'Cache-Control': 'no-cache' },
      timeout: 8000,
      onload: (r) => {
        const v = metaKey(r.responseText, 'version');
        if (!v) failed();
        else if (newerThan(v, VERSION)) { offerUpdate(v); tell(`Version ${v} is available: use the Update button`); }
        else tell(`You have the latest version (${VERSION})`);
      },
      onerror: failed,
      ontimeout: failed,
    });
  } catch { failed(); }
}
