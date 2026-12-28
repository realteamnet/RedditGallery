import { getModhash } from './getModhash';
import { st } from '../../../../state/st';

export async function api(path, params) {
  const uh = await getModhash();
  const body = new URLSearchParams({ api_type: 'json', ...params });
  if (uh) body.set('uh', uh);
  const res = await fetch(location.origin + path, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...(uh ? { 'X-Modhash': uh } : {}) },
    body,
  });
  if (res.status === 403) { st.modhash = null; throw new Error('Reddit refused that (403). Log in to Reddit in this tab and try again.'); }
  if (res.status === 429) throw new Error('Reddit is rate limiting requests. Wait a moment.');
  if (!res.ok) throw new Error(`Reddit returned HTTP ${res.status}.`);
  let j = null;
  try { j = JSON.parse(await res.text()); } catch { /* some endpoints return an empty body */ }
  const err = j?.json?.errors?.[0];
  if (err) throw new Error(err[1] || err[0]);
  return j;
}
