import { st } from '../state/st';
import { UPDATE_URL } from './constants';

export function openUpdate() {
  if (!st.updateAsked) {
    st.updateAsked = true;
    let away = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) away = true;
      else if (away) location.reload();
    });
  }
  location.assign(UPDATE_URL);
}
