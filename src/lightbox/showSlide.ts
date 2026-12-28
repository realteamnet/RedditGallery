import { cfg } from '../core/cfg';
import { pageKey } from '../core/pageKey';
import { tabFocus } from '../core/tabFocus';
import { noSound } from '../header/sound/noSound';
import { renderMute } from '../header/sound/renderMute';
import { showVol } from '../header/sound/showVol';
import { clearStage } from './clearStage';
import { holdSize } from './holdSize';
import { placeNav } from './placeNav';
import { renderNav } from './renderNav';
import { slideOut } from './slideOut';
import { lbVideo } from './videobar/lbVideo';
import { vcFresh } from './videobar/vcFresh';
import { vcLoop } from './videobar/vcLoop';
import { media } from './zoom/media';
import { loadMore } from '../loading/loadMore';
import { hidePanels } from '../plugins/sites/reddit/actions/hidePanels';
import { renderActions } from '../plugins/sites/reddit/actions/renderActions';
import { loadComments } from '../plugins/sites/reddit/comments/loadComments';
import { S } from '../state/S';
import { st } from '../state/st';
import { dom } from '../ui/dom';
import { ago } from '../util/ago';
import { awardsEl } from '../util/awardsEl';
import { el } from '../util/el';
import { feedSpan } from '../util/feedSpan';
import { makeVideo } from '../video/makeVideo';
import { startVideo } from '../video/startVideo';

// slide: 1 or -1 (wheel navigation) slides the old item out left/right and the new one in.
export function showSlide(i, slide = 0) {
  if (i < 0 || i >= S.slides.length) return;
  const changedPost = S.slides[st.lbIdx]?.post !== S.slides[i].post;
  st.lbIdx = i;
  const { post, item, pos, count } = S.slides[i];
  if (changedPost) {
    hidePanels();
    if (!dom.cmtBox.hidden) loadComments(post);            // the open comments follow the post
  }
  tabFocus.set(pageKey(), { id: post.name, pos });

  if (slide && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) slide = 0;
  const old = slide && media();
  const ghost = old ? slideOut(old, slide) : null;
  clearStage();
  let m;
  if (item.type === 'video') {
    m = makeVideo(item);
    for (const ev of ['play', 'playing', 'pause', 'ended', 'seeked', 'timeupdate', 'durationchange', 'loadedmetadata', 'progress']) m.addEventListener(ev, vcLoop);
    m.addEventListener('waiting', () => { if (m === lbVideo()) dom.vc.classList.add('wait'); });
    for (const ev of ['playing', 'canplay', 'seeked', 'error']) m.addEventListener(ev, () => { if (m === lbVideo()) dom.vc.classList.remove('wait'); });
    m.loop = cfg.loop;
    m.defaultPlaybackRate = m.playbackRate = cfg.speed;
  } else {
    m = new Image();
    m.referrerPolicy = st.site.referrer;
    m.alt = post.title;
    if (item.thumb && item.thumb !== item.src) m.addEventListener('error', () => { m.src = item.thumb; }, { once: true });
    m.src = item.src;
  }
  dom.stage.append(m);
  st.navWatch.observe(m);                              // its size is only known once it has loaded
  dom.stage.scrollTop = 0;
  dom.stage.scrollLeft = 0;
  if (slide) {
    ghost?.();
    m.classList.add(slide > 0 ? 'in-next' : 'in-prev');
    dom.stage.classList.add('sliding');                 // no scrollbar flash while it moves in
    m.addEventListener('animationend', () => {
      m.classList.remove('in-next', 'in-prev');
      dom.stage.classList.remove('sliding');
    }, { once: true });
  }
  dom.vc.classList.remove('wait');
  vcFresh();
  if (item.type === 'video') { startVideo(m); vcLoop(); }
  // The grid may only have had a still or a short clip of this item.
  st.site.full?.(item)?.then((changed) => { if (changed && S.slides[st.lbIdx]?.item === item) showSlide(st.lbIdx); });
  dom.lb.querySelectorAll<HTMLElement>('.vo').forEach((n) => { n.hidden = item.type !== 'video'; });   // video-only controls
  dom.lb.classList.toggle('vid', item.type === 'video');   // no blurred backdrop behind a video, no item count in the bar
  renderMute();                                     // greyed out when this video is known to be silent
  if (noSound()) showVol(false);
  renderNav();
  placeNav();
  const amb = item.type === 'image' ? item.thumb || item.src : item.thumb;
  dom.lb.style.setProperty('--amb', amb ? `url("${amb.replace(/["\\\n]/g, encodeURIComponent)}")` : 'none');

  dom.cap.replaceChildren();
  const title = el('a', '', post.title);
  title.href = st.site.postHref(post);
  title.target = '_blank';
  title.rel = 'noopener noreferrer';
  const row = el('div', 'row');
  if (count > 1) row.append(el('span', '', `${pos + 1} of ${count}`));
  if (post.subreddit) row.append(
    feedSpan('r/' + post.subreddit, 'r/' + post.subreddit),
    feedSpan('u/' + post.author, 'user/' + post.author),
  );
  if (post.created_utc) row.append(el('span', '', ago(post.created_utc) + ' ago'));
  const aw = awardsEl(post);
  if (aw) row.append(aw);
  if (item.external) {
    const ext = el('a', '', 'Open linked page');
    ext.href = post.url_overridden_by_dest || post.url;
    ext.target = '_blank';
    ext.rel = 'noopener noreferrer';
    row.append(ext);
  }
  dom.cap.append(title, row);
  renderActions();
  holdSize(m, item);                                // last: the caption and the bars above decide how high the stage is

  for (const j of [i + 1, i - 1]) {
    const sl = S.slides[j];
    if (sl && sl.item.type === 'image') { const p = new Image(); p.referrerPolicy = st.site.referrer; p.src = sl.item.src; }
  }
  if (i >= S.slides.length - 8) loadMore();
}
