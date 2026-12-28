// The DASH manifest names the real audio file; null when it cannot be read, [] when it has no audio.
export function mpdAudio(xml, base) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror') || !doc.querySelector('MPD')) return null;
  const reps = [...doc.querySelectorAll('AdaptationSet')]
    .filter((s) => /audio/i.test(s.getAttribute('contentType') || s.getAttribute('mimeType') || s.querySelector('Representation')?.getAttribute('mimeType') || ''))
    .flatMap((s) => [...s.querySelectorAll('Representation')])
    .sort((x, y) => (+y.getAttribute('bandwidth') || 0) - (+x.getAttribute('bandwidth') || 0));
  return reps.map((r) => r.querySelector('BaseURL')?.textContent.trim()).filter(Boolean)
    .map((u) => new URL(u, base + '/').href);
}
