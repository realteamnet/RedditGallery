import { st } from '../state/st';

export function trusted(html) {
  if (st.ttPolicy === undefined) {
    try { st.ttPolicy = window.trustedTypes?.createPolicy('web-gallery-view', { createHTML: (s) => s }) || null; } catch { st.ttPolicy = null; }
  }
  return st.ttPolicy ? st.ttPolicy.createHTML(html) : html;
}
