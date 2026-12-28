import { memKey } from '../core/memKey';
import { pageKey } from '../core/pageKey';
import { pageMem } from '../core/pageMem';
import { tabPages } from '../core/tabPages';

export function wantGallery() {
  return tabPages.has(pageKey()) || pageMem.has(memKey());
}
