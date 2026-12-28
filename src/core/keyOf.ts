import { IGNORED_PARAMS } from './constants';

export function keyOf(u) {
  const q = new URLSearchParams(u.search);
  // oxlint-disable-next-line unicorn/no-useless-spread -- a copy: keys are deleted while they are walked
  for (const k of [...q.keys()]) if (IGNORED_PARAMS.test(k)) q.delete(k);
  const qs = q.toString();
  return u.pathname.replace(/\/+$/, '').toLowerCase() + (qs ? '?' + qs : '');
}
