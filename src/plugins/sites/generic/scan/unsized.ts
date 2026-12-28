// WordPress names its thumbnails photo-300x200.jpg next to photo.jpg.
export function unsized(u) {
  return u.replace(/-\d{2,4}x\d{2,4}(\.(?:jpe?g|png|webp|gif))(?=$|[?#])/i, '$1');
}
