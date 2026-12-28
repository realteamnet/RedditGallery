// Grid tiles play a 480p rendition; the lightbox keeps the full file.
export function smallDash(u, h) {
  return (h > 480 ? u.replace(/DASH_\d+(\.mp4)/, 'DASH_480$1') : '');
}
