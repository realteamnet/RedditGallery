import { syncActions } from '../actions/syncActions';
import { S } from '../../../../state/S';
import { st } from '../../../../state/st';
import { dom } from '../../../../ui/dom';

export function closeComments() {
  if (dom.cmtBox.hidden) return;
  dom.cmtBox.hidden = true;
  dom.lb.classList.remove('cmt');
  st.cmtPost = null;
  syncActions(S.slides[st.lbIdx]?.post);
}
