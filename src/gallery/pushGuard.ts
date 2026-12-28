import { pageKey } from '../core/pageKey';
import { onGuard } from './onGuard';
import { st } from '../state/st';

export function pushGuard() {
  st.guardKey = pageKey();
  if (onGuard()) return;                           // a reload lands on the guard entry again
  const state = history.state && typeof history.state === 'object' ? history.state : null;
  try { history.pushState({ ...state, rgGuard: true }, '', location.href); } catch { /* ignore */ }
}
