import { keyOf } from './keyOf';

export function pageKey() {
  return keyOf(location);
}
