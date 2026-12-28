import { SORTS } from './source/constants';
import { S } from '../../../state/S';

// The page as a short label: r/pics, u/name, u/name/m/feed, "front page", a search.
export function redditWhere() {
  const p = S.path.split('/').filter(Boolean);
  if (SORTS.includes(p[p.length - 1])) p.pop();
  const few = (list) => { const a = list.split('+'); return a.length > 3 ? a.slice(0, 2).join('+') + ` +${a.length - 2} more` : list; };
  let text;
  if (!p.length) text = 'front page';
  else if (p[0] === 'r' && p[1]) text = 'r/' + few(p[1]) + (p[2] === 'comments' ? ' › post' : p[2] ? ' › ' + p[2] : '');
  else if ((p[0] === 'user' || p[0] === 'u') && p[1]) text = 'u/' + p[1] + (p[2] === 'm' && p[3] ? '/m/' + p[3] : p[2] ? ' › ' + p[2] : '');
  else text = p.slice(0, 2).join('/');
  const q = S.query.get('q');
  if (q) text += ': ' + (q.length > 24 ? q.slice(0, 23) + '…' : q);
  return { text, title: location.origin + S.path + '/' };
}
