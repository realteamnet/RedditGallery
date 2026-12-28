import { cfg } from '../../../../core/cfg';
import { store } from '../../../../core/store';
import { closeComments } from './closeComments';
import { loadComments } from './loadComments';
import { st } from '../../../../state/st';
import { $ } from '../../../../ui/select';

export function initComments() {
  $<HTMLButtonElement>('#cmClose').onclick = closeComments;
  $<HTMLSelectElement>('#cmSort').onchange = (e) => {
    cfg.cmtSort = (e.target as HTMLSelectElement).value;
    store.set('cmtSort', cfg.cmtSort);
    (e.target as HTMLElement).blur();
    if (st.cmtPost) loadComments(st.cmtPost);
  };
}
