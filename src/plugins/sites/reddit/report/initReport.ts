import { api } from '../actions/api';
import { hidePanels } from '../actions/hidePanels';
import { syncActions } from '../actions/syncActions';
import { toast } from '../actions/toast';
import { st } from '../../../../state/st';
import { REPORT_REASONS } from '../../../../ui/constants';
import { dom } from '../../../../ui/dom';
import { $ } from '../../../../ui/select';

export function initReport() {
  REPORT_REASONS.forEach((r) => dom.reasonSel.append(new Option(r, r)));
  $<HTMLButtonElement>('#reportCancel').onclick = hidePanels;
  $<HTMLButtonElement>('#reportSend').onclick = async () => {
    const post = st.reportPost;
    if (!post) return;
    const reason = dom.reasonSel.value;
    const other = $<HTMLInputElement>('#reportText').value.trim();
    hidePanels();
    try {
      await api('/api/report', {
        thing_id: post.name,
        reason,
        ...(reason === 'other' || other ? { other_reason: other || reason } : {}),
      });
      post._reported = true;
      toast('Report sent');
    } catch (e) {
      toast(e.message || String(e));
    }
    syncActions(post);
  };
}
