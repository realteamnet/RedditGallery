import { PACES } from './constants';
import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';

// The pace menu: the fixed steps, the current value when it is one the user typed, and
// the entry that asks for a number.
export function fillPace() {
  const label = (ms) => (PACES.find((p) => p.ms === ms)?.text ?? String(Math.round(ms / 10) / 100)) + ' s';
  const list = PACES.map((p) => p.ms);
  if (!list.includes(cfg.galleryMs)) list.push(cfg.galleryMs);
  list.sort((a, b) => a - b);
  dom.gmsSel.replaceChildren(...list.map((ms) => new Option(label(ms), String(ms))), new Option('custom…', 'custom'));
  dom.gmsSel.value = String(cfg.galleryMs);
}
