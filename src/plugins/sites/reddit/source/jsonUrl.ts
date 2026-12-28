import { S } from '../../../../state/S';

export function jsonUrl() {
  const q = new URLSearchParams(S.query);
  q.set('raw_json', '1');
  q.set('limit', '100');
  q.delete('count');
  if (S.after) q.set('after', S.after); else q.delete('after');
  return `${location.origin}${S.path ? S.path + '.json' : '/.json'}?${q}`;
}
