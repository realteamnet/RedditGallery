import { dom } from '../../ui/dom';

// The picture or video the lightbox shows now (not one that is sliding out).
export function media(): HTMLElement | null {
  return dom.stage.querySelector<HTMLElement>('img:not(.ghost),video:not(.ghost)');
}
