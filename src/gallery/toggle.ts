import { memKey } from '../core/memKey';
import { pageMem } from '../core/pageMem';
import { closeGallery } from './closeGallery';
import { openGallery } from './openGallery';
import { dom } from '../ui/dom';

// Only a deliberate open is remembered for the page.
export function toggle() {
  if (dom.app.classList.contains('open')) return closeGallery();
  pageMem.add(memKey());
  openGallery();
}
