import { DROP_TAGS, KEEP_TAGS } from './constants';

export function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  const out = document.createDocumentFragment();
  const copy = (from, to) => {
    for (const n of from.childNodes) {
      if (n.nodeType === 3) { to.append(n.textContent); continue; }
      if (n.nodeType !== 1 || DROP_TAGS.test(n.tagName)) continue;
      if (!KEEP_TAGS.test(n.tagName)) { copy(n, to); continue; }   // unwrap, keep the text
      const e = document.createElement(n.tagName);
      if (n.tagName === 'A') {
        try {
          const u = new URL(n.getAttribute('href') || '', location.origin);
          if (/^https?:$/.test(u.protocol)) Object.assign(e, { href: u.href, target: '_blank', rel: 'noopener noreferrer' });
        } catch { /* left as plain text */ }
      }
      copy(n, e);
      to.append(e);
    }
  };
  copy(doc.body, out);
  return out;
}
