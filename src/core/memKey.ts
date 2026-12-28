import { REDDIT } from './constants';
import { pageKey } from './pageKey';
import { feedKey } from '../plugins/sites/reddit/source/feedKey';

export function memKey() {
  return (REDDIT ? feedKey() || pageKey() || '/' : location.host + (pageKey() || '/'));
}
