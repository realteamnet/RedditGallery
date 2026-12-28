import { cfg } from '../../../../core/cfg';
import { syncActions } from '../actions/syncActions';
import { renderComment } from './renderComment';
import { st } from '../../../../state/st';
import { dom } from '../../../../ui/dom';
import { $ } from '../../../../ui/select';
import { el } from '../../../../util/el';
import { plural } from '../../../../util/plural';
import { redditGet } from '../../../../video/redditGet';

export async function loadComments(post) {
  st.cmtPost = post;
  const sort = cfg.cmtSort;
  $('#cmTitle').textContent = plural(post.num_comments, 'comment');
  $<HTMLAnchorElement>('#cmOpen').href = location.origin + post.permalink;
  $<HTMLSelectElement>('#cmSort').value = sort;
  dom.cmtList.scrollTop = 0;
  syncActions(post);
  const key = post.name + ' ' + sort;
  if (st.cmtCache.has(key)) { dom.cmtList.replaceChildren(st.cmtCache.get(key)); return; }
  dom.cmtList.replaceChildren(el('div', 'cnote', 'Loading comments…'));
  try {
    const res = await redditGet(`${location.origin}${post.permalink.replace(/\/?$/, '/')}.json?raw_json=1&limit=200&depth=8&sort=${sort}`);
    if (!res.ok) throw new Error(res.status === 429 ? 'Reddit is rate limiting requests. Wait a moment.' : `Reddit returned HTTP ${res.status}.`);
    const json = await res.json();
    if (st.cmtPost !== post || cfg.cmtSort !== sort) return;      // moved on while this was loading
    const wrap = el('div');
    for (const c of json?.[1]?.data?.children || []) { const x = renderComment(c, post); if (x) wrap.append(x); }
    if (!wrap.childNodes.length) wrap.append(el('div', 'cnote', 'No comments yet.'));
    st.cmtCache.set(key, wrap);
    dom.cmtList.replaceChildren(wrap);
  } catch (e) {
    if (st.cmtPost !== post) return;
    const err = el('div', 'cnote err', (e.message || String(e)) + ' Click to retry.');
    err.onclick = () => loadComments(post);
    dom.cmtList.replaceChildren(err);
  }
}
