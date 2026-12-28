import { exitFs } from './exitFs';
import { inFs } from './inFs';
import { reqFs } from './reqFs';
import { st } from '../../state/st';

export function toggleFullscreen() {
  st.fsByUs = inFs();
  try { (inFs() ? exitFs() : reqFs())?.catch?.(() => {}); } catch { /* ignore */ }
}
