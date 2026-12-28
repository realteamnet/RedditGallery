import { dom } from './dom';

// One element of the gallery (everything lives in the shadow root).
export function $<T extends HTMLElement = HTMLElement>(sel: string): T {
  return dom.root.querySelector<T>(sel);
}
