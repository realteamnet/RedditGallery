import { cfg } from '../core/cfg';
import { st } from '../state/st';
import { audioUrls } from './audioUrls';
import { soundChanged } from './soundChanged';
import { upgradeRedgifs } from './upgradeRedgifs';
import { watchSound } from './watchSound';

export function makeVideo(item, { small = false } = {}) {
  const v = document.createElement('video');
  const src = (small && item.tile) || item.src;
  Object.assign(v, { src, loop: true, playsInline: true, autoplay: true, muted: cfg.muted, volume: cfg.volume });
  v._item = item;
  v._small = small;
  if (src !== item.src) v.addEventListener('error', () => { v.src = item.src; v.play().catch(() => {}); }, { once: true });
  if (item.redgifs && (!small || !cfg.muted)) upgradeRedgifs(v);          // tiles fetch it only when sound is on
  else if (item.sound === undefined && !item.audio && !item.redgifs && src === item.src) watchSound(v, item);   // a preview clip says nothing about the real file
  if (item.audio) {
    const a = new Audio();
    a.loop = true;
    a.preload = 'none';
    let list = null, n = 0, started = false;
    const next = () => {
      if (n >= list.length) { a.removeAttribute('src'); item.sound = false; soundChanged(item); return; }
      a.src = list[n++];
      if (!v.paused && !v.muted) a.play().catch(() => {});
    };
    a.addEventListener('error', () => { if (list && a.getAttribute('src')) next(); });
    a.addEventListener('loadedmetadata', () => {
      item._audioP = Promise.resolve([a.src]);             // remember the name that worked
      if (item.sound !== true) { item.sound = true; soundChanged(item); }
    });
    // The <video> element is the master: its muted/volume/play state drives the audio file.
    const refresh = () => {
      a.muted = v.muted;
      a.volume = v.volume;
      a.loop = v.loop;
      a.playbackRate = v.playbackRate;
      if (v.paused || v.muted || v.readyState < 2) { a.pause(); return; }
      if (!started) {
        started = true;
        audioUrls(item).then((l) => { if (st.live.has(v)) { list = l; next(); } });
        return;
      }
      if (!list || !a.getAttribute('src')) return;
      if (Math.abs(a.currentTime - v.currentTime) > 0.3) { try { a.currentTime = v.currentTime; } catch { /* not ready yet */ } }
      a.play().catch(() => {});
    };
    ['play', 'pause', 'playing', 'waiting', 'seeked', 'volumechange', 'ratechange', 'timeupdate'].forEach((ev) => v.addEventListener(ev, refresh));
    v._audio = a;
  }
  st.live.add(v);
  return v;
}
