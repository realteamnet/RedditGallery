import { cfg } from '../core/cfg';
import { dom } from '../ui/dom';

// Until its file arrives an element has no size of its own: the view would open empty and
// jump to size once the file is in. The item's known dimensions give it its final box at
// once, with the picture the grid has already loaded in it.
export function holdSize(m, item) {
  if (!(item.w > 0 && item.h > 0)) return;
  const cs = getComputedStyle(dom.stage);
  const w = dom.stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const h = dom.stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  if (cfg.fit !== 'width' && w > 0 && h > 0) m.style.width = Math.round(item.w * Math.min(1, w / item.w, h / item.h)) + 'px';
  m.style.aspectRatio = `${item.w} / ${item.h}`;
  if (item.thumb) m.style.background = `url("${item.thumb.replace(/["\\\n]/g, encodeURIComponent)}") center / contain no-repeat`;
  const done = () => { m.style.width = ''; m.style.aspectRatio = ''; m.style.background = ''; };
  m.addEventListener(m.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', done, { once: true });
  m.addEventListener('error', done, { once: true });
}
