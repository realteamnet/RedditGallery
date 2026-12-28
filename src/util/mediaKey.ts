// A repost or crosspost carries the same file, so the address (without its query string)
// identifies it. A re-upload of the same picture gets a new address and is not caught.
export function mediaKey(items) {
  return items.map((it) => {
    let u = it.src || '';
    try { const p = new URL(u); u = p.host.replace(/^www\./, '') + p.pathname; } catch { /* keep as is */ }
    return u.toLowerCase().replace(/\.(jpe?g|png|webp|avif|gifv?|mp4)$/, '');
  }).sort().join('|');
}
