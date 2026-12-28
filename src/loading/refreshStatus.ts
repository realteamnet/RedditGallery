import { cfg } from '../core/cfg';
import { setStatus } from './setStatus';
import { S } from '../state/S';

export function refreshStatus() {
  if (S.done) {
    setStatus(S.slides.length ? 'End of feed'
      : S.all.length && cfg.filter !== 'all' ? 'Nothing in this feed matches the filter.'
      : 'No images or videos found in this feed.');
  } else {
    setStatus(S.emptyStreak >= 5 ? 'No matching media in the last few pages. Scroll or click here to keep looking.' : '');
  }
}
