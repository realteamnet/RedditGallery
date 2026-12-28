import { showSlide } from './showSlide';
import { S } from '../state/S';
import { st } from '../state/st';

export function stepItem(d) { const cur = S.slides[st.lbIdx]; if (cur && cur.count > 1) showSlide(cur.first + (cur.pos + d + cur.count) % cur.count); }
