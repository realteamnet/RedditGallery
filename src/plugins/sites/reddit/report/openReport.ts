import { st } from '../../../../state/st';
import { dom } from '../../../../ui/dom';
import { $ } from '../../../../ui/select';

export function openReport(post) {
  st.reportPost = post;
  $<HTMLInputElement>('#reportText').value = '';
  dom.reportBox.hidden = false;
}
