import { closeComments } from './closeComments';
import { openComments } from './openComments';
import { dom } from '../../../../ui/dom';

export function toggleComments(post) {
  if (!dom.cmtBox.hidden) closeComments();
  else openComments(post);
}
