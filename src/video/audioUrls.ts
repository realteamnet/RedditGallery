import { AUDIO_NAMES } from './constants';
import { gmGet } from './gmGet';
import { mpdAudio } from './mpdAudio';

export function audioUrls(item) {
  item._audioP ||= (async () => {
    const guesses = AUDIO_NAMES.map((f) => item.audio + '/' + f);
    if (item.dash) {
      try {
        const r = await gmGet(item.dash);
        const found = r.status === 200 ? mpdAudio(r.text, item.audio) : null;
        if (found) return [...found, ...guesses.filter((g) => !found.includes(g))].slice(0, found.length ? 8 : 0);
      } catch { /* fall back to the usual names */ }
    }
    return guesses;
  })();
  return item._audioP;
}
