import { abs } from './abs';
import { biggestInSrcset } from './biggestInSrcset';
import { A_MEDIA, GIF_EXT, IMG_EXT, LAZY_ATTRS, PAGE_CHROME, VID_EXT } from './constants';
import { previewOf } from './previewOf';
import { sigOf } from './sigOf';
import { unsized } from './unsized';

// Every picture and video in `doc` that could be gallery material, in document order.
// `live` is the page on screen (it has a layout to measure); a fetched page has none.
export function scan(doc, base, live) {
  const items = [], taken = new Set();
  const add = (node, it) => {
    if (!it.src || taken.has(node)) return;
    taken.add(node);
    items.push({ node, sig: sigOf(node), ...it });
  };
  const size = (n) => {
    const r = live ? n.getBoundingClientRect() : { width: 0, height: 0 };
    const w = n.naturalWidth || n.videoWidth || +n.getAttribute('width') || r.width || 0;
    const h = n.naturalHeight || n.videoHeight || +n.getAttribute('height') || r.height || 0;
    return { w, h, shown: Math.min(r.width, r.height) };
  };
  const tiny = (d) => (d.w && d.h && Math.min(d.w, d.h) < 90) || (d.shown && d.shown < 60);   // icons, avatars, spacers
  const linkOf = (n) => { const a = n.closest('a[href]'); return a ? [a, abs(a.getAttribute('href'), base)] : [null, '']; };

  for (const n of doc.querySelectorAll('img')) {
    if (n.closest(PAGE_CHROME)) continue;
    const d = size(n);
    if (tiny(d)) continue;
    const lazy = LAZY_ATTRS.map((k) => n.getAttribute(k)).find(Boolean);
    const big = biggestInSrcset(n.getAttribute('srcset') || n.getAttribute('data-srcset'), base);
    const thumb = abs(lazy || n.currentSrc || n.getAttribute('src') || '', base) || big;
    const [a, href] = linkOf(n);
    const direct = IMG_EXT.test(href) || VID_EXT.test(href) ? href : '';
    const preview = direct ? '' : previewOf(n, a, base);
    const src = direct || preview || big || unsized(thumb);
    if (!src || /\.svg(?:[?#]|$)/i.test(src)) continue;
    const video = VID_EXT.test(src);
    add(a || n, {
      type: video ? 'video' : 'image', src, thumb: thumb || (video ? '' : src), w: d.w, h: d.h, known: !!(d.w && d.h),
      link: direct ? '' : href, tile: preview, animated: GIF_EXT.test(src), gif: GIF_EXT.test(src),
      title: n.getAttribute('alt') || n.getAttribute('title') || a?.getAttribute('title') || a?.getAttribute('aria-label') || '',
    });
  }

  for (const n of doc.querySelectorAll('video')) {
    if (n.closest(PAGE_CHROME)) continue;
    const d = size(n);
    if (d.shown && d.shown < 60) continue;
    const src = abs(n.currentSrc || n.getAttribute('src') || n.querySelector('source[src]')?.getAttribute('src') || '', base);
    const poster = abs(n.getAttribute('poster') || '', base);
    const [, href] = linkOf(n);
    const title = n.getAttribute('title') || n.getAttribute('aria-label') || '';
    if (src) add(n, { type: 'video', src, thumb: poster, w: d.w, h: d.h, known: !!(d.w && d.h), link: href, title });
    // A streamed video has no file to play here (its address is a blob:), only its poster.
    else if (poster) add(n, { type: 'image', src: poster, thumb: poster, w: d.w, h: d.h, known: !!(d.w && d.h), link: href || base, external: true, title });
  }

  // Links straight to a media file whose thumbnail is a CSS background, not an <img>.
  for (const a of doc.querySelectorAll(A_MEDIA)) {
    if (a.closest(PAGE_CHROME) || a.querySelector('img,video')) continue;
    const href = abs(a.getAttribute('href'), base);
    const video = VID_EXT.test(href);
    if (!video && !IMG_EXT.test(href)) continue;
    const styled = a.matches('[style*="background-image"]') ? a : a.querySelector('[style*="background-image"]');
    const bg = /url\(["']?([^"')]+)/.exec(styled?.getAttribute('style') || '')?.[1];
    const d = size(a);
    if (!bg && !(d.shown >= 60)) continue;         // a text link, not a tile
    add(a, {
      type: video ? 'video' : 'image', src: href, thumb: bg ? abs(bg, base) : (video ? '' : href), w: d.w, h: d.h, known: !!(d.w && d.h),
      link: '', animated: GIF_EXT.test(href), gif: GIF_EXT.test(href), title: a.getAttribute('title') || a.textContent.trim().slice(0, 120),
    });
  }

  items.sort((x, y) => (x.node.compareDocumentPosition(y.node) & 2 ? 1 : -1));   // 2: y comes first
  const groups = new Map();
  for (const c of items) groups.set(c.sig, (groups.get(c.sig) || 0) + 1);
  return { items, groups, top: Math.max(0, ...groups.values()) };
}
