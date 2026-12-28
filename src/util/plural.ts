import { fmt } from './fmt';

export function plural(n, word) {
  return `${fmt(n)} ${word}${n === 1 ? '' : 's'}`;
}
