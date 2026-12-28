import { loadMore } from '../../../loading/loadMore';
import { maybeFill } from '../../../loading/maybeFill';
import { maybeRestore } from '../../../loading/maybeRestore';
import { refreshStatus } from '../../../loading/refreshStatus';
import { setStatus } from '../../../loading/setStatus';
import { updateCount } from '../../../loading/updateCount';
import { grow } from './grow';
import { harvest } from './harvest';
import { nextPage } from './nextPage';
import { scan } from './scan/scan';
import { webState } from './webState';
import { S } from '../../../state/S';

export async function webLoad() {
  if (S.loading || S.done) return;
  S.loading = true;
  const gen = S.gen, g = webState();
  setStatus('Loading…');
  try {
    let added = harvest(scan(document, location.href, true), g);
    if (!added && g.noGrow < 2) {                  // two fruitless tries: this page does not grow
      await grow();
      if (gen !== S.gen) return;
      added = harvest(scan(document, location.href, true), g);
      g.noGrow = added ? 0 : g.noGrow + 1;
    }
    if (!added) {
      added = await nextPage(g, gen);
      if (gen !== S.gen) return;
    }
    if (!added && g.noGrow >= 2 && !g.next) S.done = true;
    S.emptyStreak = added ? 0 : S.emptyStreak + 1;
    updateCount();
    refreshStatus();
    maybeRestore();
  } catch (e) {
    if (gen === S.gen) setStatus(e.message || String(e), true);
  } finally {
    if (gen === S.gen) {
      S.loading = false;
      if (S.restore && !S.done) loadMore();
      else maybeFill(true);
    }
  }
}
