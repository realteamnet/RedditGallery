import { pageKey } from '../core/pageKey';
import { tabFocus } from '../core/tabFocus';
import { showVol } from '../header/sound/showVol';
import { clearStage } from './clearStage';
import { exitFs } from './toolbar/exitFs';
import { inFs } from './toolbar/inFs';
import { hidePanels } from '../plugins/sites/reddit/actions/hidePanels';
import { closeComments } from '../plugins/sites/reddit/comments/closeComments';
import { S } from '../state/S';
import { st } from '../state/st';
import { syncAutoplay } from '../tiles/syncAutoplay';
import { dom } from '../ui/dom';

export function closeLb() {
  if (!dom.lb.classList.contains('open')) return;
  tabFocus.del(pageKey());
  dom.lb.classList.remove('open', 'idle');
  showVol(false);
  hidePanels();
  closeComments();
  if (inFs()) { try { exitFs()?.catch?.(() => {}); } catch { /* ignore */ } }
  clearStage();
  const s = S.slides[st.lbIdx];
  if (s) {
    s.tile._show?.(s.pos);                              // grid tile shows the image you stopped on
    // The grid stays where it was. It only moves when the item you stopped on is off screen.
    const top = dom.grid.offsetTop + parseFloat(s.tile.style.top), view = dom.scroller.scrollTop;
    if (top + parseFloat(s.tile.style.height) <= view || top >= view + dom.scroller.clientHeight) s.tile.scrollIntoView({ block: 'center' });
  }
  st.lbIdx = -1;
  syncAutoplay();                                       // the grid picks up where it left off
}
