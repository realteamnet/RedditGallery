import { renderMute } from '../header/sound/renderMute';
import { S } from '../state/S';
import { st } from '../state/st';

export function soundChanged(item) {
  if (S.slides[st.lbIdx]?.item === item) renderMute();
}
