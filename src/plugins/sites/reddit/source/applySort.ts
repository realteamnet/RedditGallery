import { reset } from '../../../../loading/reset';
import { SORTS } from './constants';
import { isListingPath } from './isListingPath';
import { S } from '../../../../state/S';

export function applySort(sort, time) {
  S.restore = null;
  const parts = S.path.split('/');
  if (SORTS.includes(parts[parts.length - 1])) { parts.pop(); S.path = parts.join('/'); }
  S.query.delete('sort');
  S.query.delete('t');
  if (sort) {
    if (isListingPath(S.path)) S.path += '/' + sort;
    else S.query.set('sort', sort);
    if (sort === 'top' || sort === 'controversial') S.query.set('t', time || 'day');
  }
  reset();
}
