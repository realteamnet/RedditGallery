import { trail } from './trail';

export function leaveTo(href: string, text?: string) {
  return trail.to(href, text);
}
