import { SORTS } from './constants';
import { S } from '../../../../state/S';

export function currentSort() {
  const last = S.path.split('/').pop();
  return SORTS.includes(last) ? last : (S.query.get('sort') || '');
}
