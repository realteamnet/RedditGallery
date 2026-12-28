import { st } from '../../../../state/st';
import { ACTIONS } from '../../../../ui/constants';
import { dom } from '../../../../ui/dom';
import { fmt } from '../../../../util/fmt';
import { plural } from '../../../../util/plural';

export function syncActions(post) {
  if (!post) return;
  const state = {
    upvote: post.likes === true,
    downvote: post.likes === false,
    follow: !!post._followed,
    save: !!post.saved,
    hide: !!post.hidden,
    report: !!post._reported,
    comment: !dom.cmtBox.hidden,
  };
  for (const b of dom.postbar.querySelectorAll<HTMLElement>('.pa')) {
    const a = ACTIONS.find((x) => x.key === b.dataset.k);
    const on = !!state[a.key];
    b.classList.toggle('on', on);
    const label = a.key === 'comment' ? plural(post.num_comments, 'comment') : on && a.on ? a.on : a.label;
    b.querySelector('.t').textContent = label;
    b.title = a.key === 'comment' ? 'Show the comments here (C)' : label;
    b.setAttribute('aria-pressed', String(on));
  }
  if (st.scoreEl) {
    st.scoreEl.textContent = post.hide_score ? '•' : fmt(post.score);
    st.scoreEl.className = 'score' + (post.likes === true ? ' up' : post.likes === false ? ' down' : '');
    st.scoreEl.title = post.hide_score ? 'Score hidden for now'
      : `${post.score} point${post.score === 1 ? '' : 's'}` + (post.upvote_ratio ? `, ${Math.round(post.upvote_ratio * 100)}% upvoted` : '');
  }
}
