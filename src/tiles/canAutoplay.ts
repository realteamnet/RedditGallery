import { cfg } from '../core/cfg';

export function canAutoplay(n) {
  return cfg.autoplayAll && n._vis && !(cfg.blurNsfw && n.classList.contains('nsfw'));
}
