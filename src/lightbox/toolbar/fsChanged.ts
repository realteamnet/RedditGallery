import { closeLb } from '../closeLb';
import { hidePanels } from '../../plugins/sites/reddit/actions/hidePanels';
import { closeComments } from '../../plugins/sites/reddit/comments/closeComments';
import { st } from '../../state/st';
import { dom } from '../../ui/dom';

// The browser keeps Esc for itself in fullscreen and never passes it to the page, so a
// fullscreen exit the script did not ask for is that Esc: carry on down the Esc chain.
export function fsChanged() {
  const was = st.lbFull, ours = st.fsByUs;
  st.lbFull = dom.root.fullscreenElement === dom.lb;    // not a video the user made fullscreen itself
  st.fsByUs = false;
  if (was && !st.lbFull && !ours && dom.lb.classList.contains('open')) {
    if (!dom.reportBox.hidden) hidePanels();
    else if (!dom.cmtBox.hidden) closeComments();
    else closeLb();
  }
}
