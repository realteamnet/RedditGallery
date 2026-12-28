import { saveSound } from './saveSound';
import { st } from '../../state/st';

export function volEnd() { if (st.volDrag) { st.volDrag = false; saveSound(); } }
