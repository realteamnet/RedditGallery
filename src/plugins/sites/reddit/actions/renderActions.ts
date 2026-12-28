import { setHTML } from '../../../../core/setHTML';
import { runAction } from './runAction';
import { syncActions } from './syncActions';
import { S } from '../../../../state/S';
import { st } from '../../../../state/st';
import { ACTIONS } from '../../../../ui/constants';
import { dom } from '../../../../ui/dom';
import { el } from '../../../../util/el';

export function renderActions() {
  dom.actsEl.replaceChildren();
  dom.menuEl.replaceChildren();
  const s = S.slides[st.lbIdx];
  dom.postbar.hidden = false;
  if (!s) return;
  let votes = null;
  for (const a of ACTIONS) {
    const b = el('button', 'pa' + (a.cls ? ' ' + a.cls : ''));
    b.dataset.k = a.key;
    setHTML(b, `<svg viewBox="0 0 24 24" aria-hidden="true">${a.icon}</svg>`);
    b.append(el('span', 't', a.label));
    b.onclick = () => runAction(a, S.slides[st.lbIdx]?.post || s.post, b);
    if (a.key === 'upvote' || a.key === 'downvote') {   // ↑ score ↓ as one pill
      if (!votes) { votes = el('span', 'votes'); dom.actsEl.append(votes); }
      votes.append(b);
      if (a.key === 'upvote') { st.scoreEl = el('span', 'score'); votes.append(st.scoreEl); }
      continue;
    }
    (a.menu ? dom.menuEl : dom.actsEl).append(b);
  }
  syncActions(s.post);
}
