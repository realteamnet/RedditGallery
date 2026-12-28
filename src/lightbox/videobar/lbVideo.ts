import { media } from '../zoom/media';

export function lbVideo(): HTMLVideoElement | null {
  const m = media();
  return m && m.tagName === 'VIDEO' ? (m as HTMLVideoElement) : null;
}
