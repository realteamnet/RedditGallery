// v.redd.it serves audio as a separate file next to the silent video track.
// e.g. https://v.redd.it/abc123 — the audio file sits next to the video track (see audioUrls).
export function redditBase(fallbackUrl) {
  const m = /^(https:\/\/v\.redd\.it\/[^/]+)\//.exec(fallbackUrl || '');
  return m ? m[1] : '';
}
