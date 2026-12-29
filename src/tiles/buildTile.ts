import { cfg } from '../core/cfg';
import { tileLoud } from './tileLoud';
import { applyMute } from '../video/applyMute';
import { setHTML } from '../core/setHTML';
import { openLb } from '../lightbox/openLb';
import { st } from '../state/st';
import { active } from './active';
import { canAutoplay } from './canAutoplay';
import { holdTile } from './holdTile';
import { awardsEl } from '../util/awardsEl';
import { clamp } from '../util/clamp';
import { el } from '../util/el';
import { feedSpan } from '../util/feedSpan';
import { killVideo } from '../video/killVideo';
import { makeVideo } from '../video/makeVideo';
import { startVideo } from '../video/startVideo';

/* ---- tiles ---- */
export function buildTile(post, items, first) {
  const n = items.length;
  const it = items[0];
  const a = el('a', 'tile' + (post.over_18 ? ' nsfw' : ''));
  // The tile is a link to the post only for the moment someone asks for a new tab or the
  // link menu (modifier key, middle or right button, long press). At rest it has no
  // address, so a plain click or tap can never leave the gallery for the post page,
  // whatever else on the page is listening for clicks on links.
  const href = st.site.postHref(post);
  a.tabIndex = 0;
  a.setAttribute('role', 'link');
  a.addEventListener('pointerdown', (e) => { if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) a.href = href; else a.removeAttribute('href'); });
  a.addEventListener('contextmenu', () => { a.href = href; });
  a.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target === a) { e.preventDefault(); a.click(); } });

  let base;
  if (it.thumb || it.type === 'image' || n > 1) {
    base = new Image();
    base.decoding = 'async';
    base.referrerPolicy = st.site.referrer;
    base.alt = '';
    a._load = () => { if (!base.getAttribute('src')) base.src = it.thumb || it.src; };   // see `lazy`
  } else {
    base = document.createElement('video');
    base.muted = true; base.preload = 'metadata';
    a._load = () => { if (!base.getAttribute('src')) base.src = it.src + '#t=0.1'; };
  }
  a.append(base);

  const badge = el('span', 'badge');
  if (n > 1) badge.textContent = `1 / ${n}`;
  else if (it.type === 'video') badge.textContent = 'Video';
  else if (it.external) badge.textContent = 'Link';
  if (badge.textContent) a.append(badge);

  const meta = el('div', 'meta');
  meta.append(el('b', '', post.title));
  if (post.subreddit) meta.append(
    feedSpan('r/' + post.subreddit, 'r/' + post.subreddit, true),
    feedSpan('u/' + post.author, 'user/' + post.author, true),
  );
  const aw = awardsEl(post);
  if (aw) meta.append(aw);
  a.append(meta);

  // Multi-image posts: in-place previous/next buttons, wrapping around at both ends
  let gi = 0;
  if (n > 1) {
    a._gallery = true;
    const show = (i) => {
      gi = ((i % n) + n) % n;
      const cur = items[gi];
      base.src = cur.thumb || cur.src;
      badge.textContent = `${gi + 1} / ${n}`;
      const nx = items[(gi + 1) % n];
      const pre = new Image();
      pre.referrerPolicy = st.site.referrer;
      pre.src = nx.thumb || nx.src;
    };
    a._show = show;
    a._step = (d) => show(gi + d);
    for (const [cls, d, text] of [['tprev', -1, 'Previous image'], ['tnext', 1, 'Next image']] as const) {
      const b = el('span', 'tnav ' + cls);
      setHTML(b, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>');
      b.setAttribute('role', 'button');
      b.setAttribute('aria-label', text);
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); holdTile(a); a._step(d); });
      a.append(b);
    }
  }

  // Single videos / GIFs: play on hover, or all at once with "Autoplay all"
  if (n === 1 && it.type === 'video') {
    a._vid = true;
    let v = null;
    // Seek bar along the bottom edge, shown while hovered once the clip's length is known.
    const seek = el('span', 'seek'), bar = el('i');
    seek.append(bar);
    a.append(seek);
    let drawing = false, dragging = false;
    const draw = () => {
      if (!v || !a._hover) { drawing = false; return; }
      if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
      requestAnimationFrame(draw);
    };
    a._track = () => { if (!drawing) { drawing = true; requestAnimationFrame(draw); } };
    const seekTo = (e) => {
      if (!v?.duration) return;
      const r = seek.getBoundingClientRect();
      v.currentTime = clamp((e.clientX - r.left) / r.width, 0, 0.999) * v.duration;
      bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
    };
    seek.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      try { seek.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      seekTo(e);
    });
    seek.addEventListener('pointermove', (e) => { if (dragging) seekTo(e); });
    for (const ev of ['pointerup', 'pointercancel']) seek.addEventListener(ev, () => { dragging = false; });
    seek.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); });   // not a click on the tile
    a.addEventListener('dragstart', (e) => { if (dragging) e.preventDefault(); });         // the tile is a link

    a._play = () => {
      if (!active()) return;
      if (v) { if (v.paused) startVideo(v); return; }   // one that never started, or was stopped by the browser
      v = makeVideo(it, { small: true });
      v.muted = !tileLoud(a);
      v.addEventListener('loadedmetadata', () => a.classList.add('seekable'));
      base.after(v);
      startVideo(v);
      a._track();
    };
    a._stop = () => {
      if (!v) return;
      killVideo(v);
      v = null;
      dragging = false;
      a.classList.remove('seekable');
      bar.style.transform = '';
    };
  }

  // Not for touch: a tap would start a video only for the lightbox it opens to stop it again.
  a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; if (st.heldTile !== a) holdTile(null); a._hover = true; if (a._vid) { a._play(); a._track(); } if (!cfg.muted) applyMute(); });
  a.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch') return; a._hover = false; if (a._vid && !canAutoplay(a)) a._stop(); if (!cfg.muted) applyMute(); });
  a.addEventListener('click', (e) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return; // let modified clicks open the post
    e.preventDefault();
    openLb(first + gi);
  });
  return a;
}
