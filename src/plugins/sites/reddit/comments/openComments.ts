import { loadComments } from './loadComments';
import { dom } from '../../../../ui/dom';

export function openComments(post) {
  dom.cmtBox.hidden = false;
  dom.lb.classList.add('cmt');
  loadComments(post);
}
