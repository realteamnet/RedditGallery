import { closeGallery } from './closeGallery';
import { toggle } from './toggle';
import { lbMute } from '../header/sound/lbMute';
import { closeLb } from '../lightbox/closeLb';
import { showSlide } from '../lightbox/showSlide';
import { toggleFill } from '../lightbox/toolbar/toggleFill';
import { toggleFullscreen } from '../lightbox/toolbar/toggleFullscreen';
import { wake } from '../lightbox/toolbar/wake';
import { lbVideo } from '../lightbox/videobar/lbVideo';
import { togglePlay } from '../lightbox/videobar/togglePlay';
import { hidePanels } from '../plugins/sites/reddit/actions/hidePanels';
import { closeComments } from '../plugins/sites/reddit/comments/closeComments';
import { st } from '../state/st';
import { dom } from '../ui/dom';

export function initKeys() {
  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.code === 'KeyG') { e.preventDefault(); toggle(); return; }
    if (!dom.app.classList.contains('open')) return;

    const t = e.composedPath()[0] as HTMLElement;
    const typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (typing) { if (e.key === 'Escape') { t.blur(); hidePanels(); } return; }

    const lbOpen = dom.lb.classList.contains('open');
    if (lbOpen) wake();
    const panelOpen = !dom.reportBox.hidden;
    let handled = true;
    if (e.key === 'Escape') {
      if (panelOpen) hidePanels();
      else if (lbOpen && !dom.cmtBox.hidden) closeComments();
      else if (lbOpen) closeLb();
      else closeGallery();
    }
    else if (st.site.key(e, lbOpen)) { /* the plugin's own shortcut */ }
    else if (lbOpen && e.key === 'ArrowRight') showSlide(st.lbIdx + 1);
    else if (lbOpen && e.key === 'ArrowLeft') showSlide(st.lbIdx - 1);
    else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'f' || e.key === 'F')) toggleFullscreen();
    else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'm' || e.key === 'M')) lbMute();
    else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === ' ' && lbVideo()) togglePlay();
    else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'z' || e.key === 'Z')) toggleFill();
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }, true);
}
