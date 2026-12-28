import { ago } from '../../../../util/ago';
import { awardsEl } from '../../../../util/awardsEl';
import { cleanHtml } from '../../../../util/cleanHtml';
import { el } from '../../../../util/el';
import { plural } from '../../../../util/plural';

export function renderComment(c, post) {
  const d = c.data;
  if (c.kind === 'more') {
    if (!d.count) return null;
    const more = el('a', 'cmore', `${d.count} more repl${d.count > 1 ? 'ies' : 'y'} on Reddit`);
    more.href = location.origin + post.permalink + (d.parent_id?.startsWith('t1_') ? d.parent_id.slice(3) + '/' : '');
    more.target = '_blank';
    more.rel = 'noopener noreferrer';
    return more;
  }
  const n = el('div', 'cm');
  const head = el('div', 'chd');
  const who = el('a', 'cau' + (d.is_submitter ? ' op' : ''), d.author);
  who.href = `${location.origin}/user/${d.author}`;
  who.target = '_blank';
  who.rel = 'noopener noreferrer';
  head.append(who, el('span', '', d.score_hidden ? 'score hidden' : plural(d.score, 'point')), el('span', '', ago(d.created_utc)));
  if (d.stickied) head.append(el('span', 'pin', 'pinned'));
  const aw = awardsEl(d);
  if (aw) head.append(aw);
  head.title = 'Collapse or expand';
  head.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('a')) n.classList.toggle('folded'); });
  const body = el('div', 'cbd');
  body.append(cleanHtml(d.body_html));
  n.append(head, body);
  const kids = d.replies?.data?.children || [];
  if (kids.length) {
    const k = el('div', 'ckids');
    for (const r of kids) { const x = renderComment(r, post); if (x) k.append(x); }
    n.append(k);
  }
  return n;
}
