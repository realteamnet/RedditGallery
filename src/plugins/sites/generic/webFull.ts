import { videoIn } from './videoIn';
import { st } from '../../../state/st';

// Resolves to true once the item has been given the video from its own page.
export function webFull(item) {
  const page = item.page;
  if (!page) return null;
  if (!st.pageVideo.has(page)) {
    st.pageVideo.set(page, fetch(page, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.text() : ''))
      .then((html) => {
        const url = html ? videoIn(html, page) : '';
        // The same file on several pages is the site's own clip (an advert, a banner), not this item.
        if (!url || (st.videoFrom.has(url) && st.videoFrom.get(url) !== page)) return '';
        st.videoFrom.set(url, page);
        return url;
      })
      .catch(() => ''));
  }
  return st.pageVideo.get(page).then((url) => {
    if (item.page !== page) return false;
    item.page = '';
    if (!url || url === item.src) return false;
    if (item.type === 'image') item.thumb = item.thumb || item.src;
    Object.assign(item, { type: 'video', src: url, sound: undefined, animated: false, gif: false });
    return true;
  });
}
