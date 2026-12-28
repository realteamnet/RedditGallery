import { loadMore } from './loadMore';
import { S } from '../state/S';
import { dom } from '../ui/dom';

export function maybeFill(auto) {
  if (S.loading || S.done || document.hidden || !dom.app.classList.contains('open')) return;
  if (auto && (S.emptyStreak >= 5 || dom.statusEl.classList.contains('err'))) return;
  const remaining = dom.scroller.scrollHeight - dom.scroller.scrollTop - dom.scroller.clientHeight;
  if (remaining < Math.max(1200, dom.scroller.clientHeight * 1.5)) loadMore();
}
