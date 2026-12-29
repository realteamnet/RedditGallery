import { keyOf } from '../core/keyOf';
import { pageKey } from '../core/pageKey';
import { tabPages } from '../core/tabPages';
import { st } from '../state/st';

// Going somewhere else from the gallery is an ordinary page change, and the page you land
// on opens as a gallery too (for this tab only: tabPages, not the remembered pages).
// The trail is the list of gallery pages visited that way in this tab, with the place in
// it, so the header's back / forward buttons and the edge swipes can walk it. The
// browser's own Back is no use here: it is held while a gallery is open.
export const trail = (() => {
  const KEY = 'wg:trail';
  const read = () => {
    try { const t = JSON.parse(sessionStorage.getItem(KEY)); if (t && Array.isArray(t.list) && t.list[t.i]) return t; } catch { /* ignore */ }
    return { list: [], i: -1 };
  };
  const write = (t) => { try { sessionStorage.setItem(KEY, JSON.stringify(t)); } catch { /* ignore */ } };
  const go = (t, i) => {
    t.i = i;
    t.arriving = true;
    write(t);
    tabPages.add(t.list[i].key);
    location.assign(t.list[i].href);
  };
  return {
    // Called when a gallery opens: a page that was not reached through the trail starts a new one.
    here() {
      const t = read(), k = pageKey();
      if (t.i >= 0 && (t.list[t.i].key === k || t.arriving)) {
        if (!t.arriving && t.list[t.i].key === k) return;
        t.list[t.i].key = k;                         // the site may have redirected to another spelling
        t.arriving = false;
        write(t);
      } else {
        // Reached some other way (a link the gallery did not handle, the site's own page
        // change, which leaves document.referrer as it was). The browser's Back is held
        // while a gallery is open, so the trail goes on from where it was: this page gets a
        // way back. Landing on the neighbouring entry is a step along the trail, not a new page.
        if (t.i >= 0 && t.list[t.i - 1]?.key === k) { write({ list: t.list, i: t.i - 1 }); return; }
        if (t.i >= 0 && t.list[t.i + 1]?.key === k) { write({ list: t.list, i: t.i + 1 }); return; }
        const list = t.i >= 0 ? t.list.slice(Math.max(0, t.i - 30), t.i + 1) : [];
        list.push({ key: k, href: location.href, text: '' });
        write({ list, i: list.length - 1 });
      }
    },
    to(href, text) {
      const t = read(), u = new URL(href, location.href);
      if (t.i < 0) { t.list = [{ key: pageKey(), href: location.href, text: '' }]; t.i = 0; }
      t.list[t.i].text = st.site.where().text;
      t.list[t.i].href = location.href;
      t.list = t.list.slice(Math.max(0, t.i - 30), t.i + 1);
      t.list.push({ key: keyOf(u), href: u.href, text: text || '' });
      go(t, t.list.length - 1);
    },
    peek(d) { const t = read(); return (t.list[t.i]?.key === pageKey() && t.list[t.i + d]) || null; },
    step(d) { const t = read(); if (t.list[t.i]?.key !== pageKey() || !t.list[t.i + d]) return false; t.list[t.i].text = st.site.where().text; go(t, t.i + d); return true; },
  };
})();
