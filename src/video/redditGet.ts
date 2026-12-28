import { st } from '../state/st';
import { gmGet } from './gmGet';

export async function redditGet(url) {
  let res = null;
  if (!st.viaGM) {
    try { res = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }); } catch { /* try the other way */ }
    if (res && res.status !== 403) return res;
  }
  let r;
  try { r = await gmGet(url, { Accept: 'application/json' }); } catch (e) { if (res) return res; throw e; }
  if (r.status === 200) st.viaGM = true;
  return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => JSON.parse(r.text) };
}
