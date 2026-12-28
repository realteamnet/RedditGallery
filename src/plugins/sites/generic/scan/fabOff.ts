import { store } from '../../../../core/store';

// Plugin: any site, part 1. Best-effort media discovery in the page itself.
// It sits out here because looking for a media grid happens before the
// gallery is started (see the end of the file).
export function fabOff() {
  return store.get('fabOff', []).includes(location.host);
}
