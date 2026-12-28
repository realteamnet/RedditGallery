// The items of one grid share the tags and classes of their nearest ancestors. The item's
// own tag is left out: one grid may mix linked and unlinked pictures and videos.
export function sigOf(n) {
  const out = [];
  for (let p = n.parentElement, i = 0; p && p.nodeType === 1 && i < 3; p = p.parentElement, i++) {
    out.push(p.tagName + '.' + (p.classList[0] || '').replace(/\d+/g, '#'));
  }
  return out.join('<');
}
