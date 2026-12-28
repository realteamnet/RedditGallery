import { store } from '../core/store';
import { gmGet } from './gmGet';
import { RG } from './RG';

export async function redgifsToken(fresh) {
  const saved = store.get('rgToken', null);
  if (!fresh && !RG.token && saved && Date.now() - saved.at < 20 * 3600e3) Object.assign(RG, { token: saved.token, at: saved.at });
  if (!fresh && RG.token && Date.now() - RG.at < 20 * 3600e3) return RG.token;
  const r = await gmGet('https://api.redgifs.com/v2/auth/temporary');
  const token = r.status === 200 ? JSON.parse(r.text).token : '';
  if (!token) throw new Error(`Redgifs refused a token (HTTP ${r.status})`);
  Object.assign(RG, { token, at: Date.now() });
  store.set('rgToken', { token, at: RG.at });
  return token;
}
