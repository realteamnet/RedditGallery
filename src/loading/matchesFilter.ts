import { cfg } from '../core/cfg';

// Each item lands in exactly one bucket:
//   gifs      GIF-format loops: .gif files, imgur GIFVs, GIFs Reddit converted, GIF gallery items
//   animated  other looping clips: redgifs-style loops from external sites, animated WebP
//   videos    regular videos
//   pictures  still images
export function matchesFilter(it) {
  switch (cfg.filter) {
    case 'videos': return it.type === 'video' && !it.animated;
    case 'animated': return !!it.animated && !it.gif;
    case 'gifs': return !!it.animated && !!it.gif;
    case 'pictures': return it.type === 'image' && !it.animated;
    default: return true;
  }
}
