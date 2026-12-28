import { S } from '../../../../state/S';

export function sourceString() {
  const q = new URLSearchParams(S.query);
  ['sort', 't', 'after', 'count', 'raw_json', 'limit'].forEach((k) => q.delete(k));
  const qs = q.toString();
  return S.path.replace(/^\//, '') + (qs ? '?' + qs : '');
}
