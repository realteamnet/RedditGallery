import { closeGallery } from '../gallery/closeGallery';
import { refreshFeed } from './refreshFeed';
import { $ } from '../ui/select';

export function initHeaderButtons() {
  $<HTMLButtonElement>('#refresh').onclick = refreshFeed;
  $<HTMLButtonElement>('#lbRefresh').onclick = refreshFeed;
  $<HTMLButtonElement>('#close').onclick = () => closeGallery();
}
