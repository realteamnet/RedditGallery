import { st } from '../../state/st';

export function holdOff() { st.scrollHold = false; st.scrollLast = 0; }
