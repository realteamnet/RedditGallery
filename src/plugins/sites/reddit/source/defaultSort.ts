import { S } from '../../../../state/S';

// The order Reddit uses when the address names none: best on the front page, new on a
// user's page, relevance in a search, hot everywhere else (subreddits, multireddits).
// From how Reddit behaves, not from anything the listing says; an account's own
// preferences can differ.
export function defaultSort() {
  const p = S.path.replace(/\/+$/, '');
  if (!p) return 'best';
  if (p.endsWith('/search')) return 'relevance';
  if (/^\/(u|user)\/[^/]+(\/(submitted|posts|overview))?$/.test(p)) return 'new';
  return 'hot';
}
