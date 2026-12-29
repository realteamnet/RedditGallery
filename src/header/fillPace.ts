import { PACES } from './constants';
import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';

// Shows the pace in its box: a fixed step by its label (1.3), anything else as typed.
export function fillPace() {
  const text = PACES.find((p) => p.ms === cfg.galleryMs)?.text ?? String(Math.round(cfg.galleryMs / 10) / 100);
  dom.gmsSel.value = text + ' s';
  dom.gmsSel.placeholder = text + ' s';
}
