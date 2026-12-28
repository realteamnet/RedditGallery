import { syncFab } from '../../../gallery/syncFab';
import { fabOff } from './scan/fabOff';
import { webFull } from './webFull';
import { webLoad } from './webLoad';
import type { SitePlugin } from '../../../plugins/sites/SitePlugin';

export const generic: SitePlugin = {
  cls: 'web',
  referrer: '',                // other sites often refuse their media without their own referer
  hidePage: false,             // the page stays rendered: its lazy loading and infinite scroll feed the gallery
  load: webLoad,
  full: webFull,
  postHref: (post) => post.link,
  key: () => false,
  fabHidden: fabOff,
  // The site, plus the last part of the address when the page is not the site's front page.
  where() {
    let last = location.pathname.split('/').filter(Boolean).pop() || '';
    try { last = decodeURIComponent(last); } catch { /* keep it as it is */ }
    last = last.replace(/\.(html?|php|aspx?)$/i, '').replace(/[-_+]+/g, ' ').trim();
    if (last.length > 26) last = last.slice(0, 25) + '…';
    return { text: location.hostname.replace(/^www\./i, '') + (last ? ' › ' + last : ''), title: location.href };
  },
  button: syncFab,
  start: syncFab,
};
