import { st } from '../state/st';
import { el } from './el';

// Award icons (up to five) and the total; null when the post or comment has none.
export function awardsEl(d) {
  const list = (d.all_awardings || []).filter((a) => a.count > 0);
  const total = d.total_awards_received || list.reduce((s, a) => s + a.count, 0);
  if (!total) return null;
  const wrap = el('span', 'awards');
  wrap.title = list.length ? list.map((a) => a.name + (a.count > 1 ? ' ×' + a.count : '')).join(', ') : `${total} awards`;
  for (const a of list.slice(0, 5)) {
    const src = (a.resized_icons || []).find((r) => r.width >= 32)?.url || a.icon_url;
    if (!src) continue;
    const i = new Image();
    i.referrerPolicy = st.site.referrer;
    i.alt = a.name || '';
    i.loading = 'lazy';
    i.src = src;
    wrap.append(i);
  }
  wrap.append(el('span', '', list.length ? String(total) : `🏆 ${total}`));
  return wrap;
}
