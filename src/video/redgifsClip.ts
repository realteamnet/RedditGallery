import { gmGet } from './gmGet';
import { redgifsToken } from './redgifsToken';
import { RG } from './RG';

export function redgifsClip(id) {
  if (!RG.clips.has(id)) {
    const p = (async () => {
      for (const fresh of [false, true]) {
        const r = await gmGet(`https://api.redgifs.com/v2/gifs/${id}`, { Authorization: 'Bearer ' + await redgifsToken(fresh) });
        if (r.status === 401) continue;                  // token expired early
        const g = r.status === 200 ? JSON.parse(r.text).gif : null;
        if (!g?.urls) throw new Error(`Redgifs returned HTTP ${r.status}`);
        return { hd: g.urls.hd || g.urls.sd, sd: g.urls.sd || g.urls.hd, sound: g.hasAudio !== false };
      }
      throw new Error('Redgifs refused the request');
    })();
    p.catch(() => RG.clips.delete(id));                 // let a later hover try again
    RG.clips.set(id, p);
  }
  return RG.clips.get(id);
}
