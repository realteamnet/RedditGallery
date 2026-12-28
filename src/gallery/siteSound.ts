import { store } from '../core/store';
import { adoptSound } from '../header/sound/adoptSound';
import { st } from '../state/st';

// The site's own players may hold a mute / volume setting (Reddit carries one from video
// to video). It is taken over when it has changed since the gallery last looked, so the
// later of the two choices, the site's or the gallery's, is the one in force.
export function siteSound() {
  const now = st.site.sound?.();
  if (!now) return;
  const seen = store.get('siteSound', null);
  if (seen && seen.muted === now.muted && Math.abs(seen.volume - now.volume) < 0.005) return;
  store.set('siteSound', now);
  adoptSound(now.muted, now.volume);
}
