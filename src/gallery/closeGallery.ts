import { memKey } from '../core/memKey';
import { pageKey } from '../core/pageKey';
import { pageMem } from '../core/pageMem';
import { tabFocus } from '../core/tabFocus';
import { tabPages } from '../core/tabPages';
import { hideGallery } from './hideGallery';
import { onGuard } from './onGuard';

export function closeGallery() {
  tabPages.del(pageKey());
  pageMem.del(memKey());
  tabFocus.del(pageKey());
  hideGallery();
  if (onGuard()) history.back();                   // drop the guard entry, so the next Back really leaves
}
