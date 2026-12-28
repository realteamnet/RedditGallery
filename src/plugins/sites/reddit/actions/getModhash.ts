import { st } from '../../../../state/st';
import { redditGet } from '../../../../video/redditGet';

export async function getModhash() {
  if (st.modhash !== null) return st.modhash;
  try {
    const r = await redditGet(location.origin + '/api/me.json?raw_json=1');
    const j = await r.json();
    st.modhash = j?.data?.modhash || '';
  } catch { st.modhash = ''; }
  return st.modhash;
}
