import { loadMore } from '../../../../loading/loadMore';
import { matchesFilter } from '../../../../loading/matchesFilter';
import { maybeFill } from '../../../../loading/maybeFill';
import { maybeRestore } from '../../../../loading/maybeRestore';
import { refreshStatus } from '../../../../loading/refreshStatus';
import { setStatus } from '../../../../loading/setStatus';
import { updateCount } from '../../../../loading/updateCount';
import { extractMedia } from './extractMedia';
import { jsonUrl } from '../source/jsonUrl';
import { S } from '../../../../state/S';
import { addPost } from '../../../../tiles/addPost';
import { mediaKey } from '../../../../util/mediaKey';
import { redditGet } from '../../../../video/redditGet';

export async function redditLoad() {
  if (S.loading || S.done) return;
  S.loading = true;
  const gen = S.gen;
  setStatus('Loading…');
  try {
    const res = await redditGet(jsonUrl());
    if (!res.ok) {
      throw new Error(
        res.status === 429 ? 'Reddit is rate limiting requests (429). Wait a moment, then click here to retry.' :
        res.status === 403 ? 'Reddit refused access (403). The feed may be private, quarantined or age-gated. Click here to retry.' :
        res.status === 404 ? 'Nothing found at this address (404).' :
        `Request failed (HTTP ${res.status}). Click here to retry.`);
    }
    let json;
    try { json = await res.json(); } catch { throw new Error('Reddit did not return a listing for this page.'); }
    if (gen !== S.gen) return;

    const listing = Array.isArray(json) ? json[0] : json;      // comment pages return [post, comments]
    const children = listing?.data?.children || [];
    S.after = listing?.data?.after || null;
    if (!S.after) S.done = true;

    let added = 0;
    for (const c of children) {
      if (c.kind !== 't3') continue;
      const post = c.data;
      if (S.seen.has(post.name)) continue;                      // same post again, from overlapping pages
      S.seen.add(post.name);
      const items = extractMedia(post);
      if (!items.length) continue;
      const key = mediaKey(items);
      if (key) {
        if (S.media.has(key)) { S.dupes++; continue; }
        S.media.add(key);
      }
      S.all.push({ post, items });
      const shown = items.filter(matchesFilter);
      if (!shown.length) continue;
      addPost(post, shown);
      added++;
    }
    S.emptyStreak = added ? 0 : S.emptyStreak + 1;
    updateCount();
    refreshStatus();
    maybeRestore();
  } catch (e) {
    if (gen === S.gen) setStatus(e.message || String(e), true);
  } finally {
    if (gen === S.gen) {
      S.loading = false;
      if (S.restore && !S.done) loadMore();   // keep paging until the remembered item turns up
      else maybeFill(true);
    }
  }
}
