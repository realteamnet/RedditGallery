import { wake } from './wake';
import { cfg } from '../core/cfg';
import { navWatchStart } from '../gallery/navWatchStart';
import { lbVideo } from '../lightbox/videobar/lbVideo';
import { maybeFill } from '../loading/maybeFill';
import { S } from '../state/S';
import { st } from '../state/st';
import { canAutoplay } from './canAutoplay';
import { holdTile } from './holdTile';
import { dom } from '../ui/dom';
import { startVideo } from '../video/startVideo';

export function initTiles() {
  // Starting a video costs a request and a decoder, so a tile has to stay on screen for a
  // moment first: tiles that only fly past during a fast scroll never start.
  st.io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const t = en.target as HTMLElement;
      t._vis = en.isIntersecting;
      if (!en.isIntersecting && t === st.heldTile) holdTile(null);
      if (!t._vid) continue;
      clearTimeout(t._due);
      if (!en.isIntersecting) { t._hover = false; t._stop(); }
      else if (cfg.autoplayAll) t._due = setTimeout(() => { if (t.isConnected && canAutoplay(t)) t._play(); }, 150);
    }
  }, { root: dom.scroller });
  // Tile pictures load one and a half screens ahead of the scroll. The browser's own lazy
  // loading does not reliably look ahead inside a nested scroller, so pictures popped in late.
  st.lazy = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      st.lazy.unobserve(en.target);
      (en.target as HTMLElement)._load();
    }
  }, { root: dom.scroller, rootMargin: '150% 0px' });
  window.addEventListener('focus', wake);
  window.addEventListener('pageshow', wake);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      S.tiles.forEach((t) => { t.el._hover = false; t.el._stop?.(); });   // the pointer will not be where it was
      const v = dom.lb.classList.contains('open') && lbVideo();
      st.bgPaused = v && !v.paused ? v : null;
      st.bgPaused?.pause();
      clearInterval(st.galleryTimer);
      st.galleryTimer = null;
      clearInterval(st.navTimer);
      st.navTimer = null;
      return;
    }
    wake();
    if (st.bgPaused && st.bgPaused === lbVideo()) startVideo(st.bgPaused);
    st.bgPaused = null;
    navWatchStart();
    maybeFill(false);
  });
}
