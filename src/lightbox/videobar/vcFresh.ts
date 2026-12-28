import { st } from '../../state/st';

export function vcFresh() { st.seekW = 0; st.seekPx = st.nowS = st.durS = -1; st.vcShown = null; }
