import { SVG } from './SVG';

export const LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

const SPEAKER = '<path d="M2.5 9h4l5.5-4.6v15.2L6.5 15h-4z"/>';

export const TB_ICON = {
  // A plain, large speaker (no ring): two waves when the sound is on (accent colour), an x
  // when muted (one colour), and the same greyed out (.none) when the media has no audio.
  sound: SVG(`${SPEAKER}<path d="M15.2 8.6a4.8 4.8 0 010 6.8M18 5.6a9 9 0 010 12.8" ${LINE}/>`),
  muted: SVG(`${SPEAKER}<path d="M15.5 9l6 6m0-6l-6 6" ${LINE}/>`),
  nosound: SVG(`${SPEAKER}<path d="M15.5 9l6 6m0-6l-6 6" ${LINE}/>`),
  fitScreen: SVG(`<rect x="3" y="5" width="18" height="14" rx="2" ${LINE}/><rect x="9" y="8" width="6" height="8" rx="1"/>`),
  fitWidth: SVG(`<rect x="3" y="5" width="18" height="14" rx="2" ${LINE}/><path d="M7 12h10M9 9.5 6.5 12 9 14.5M15 9.5l2.5 2.5-2.5 2.5" ${LINE}/>`),
  loop: SVG(`<path d="M4 12a6 6 0 016-6h7M20 12a6 6 0 01-6 6H7" ${LINE}/><path d="M15 3l3 3-3 3M9 21l-3-3 3-3" ${LINE}/>`),
};

export const OPT_ICON = {
  // The Gallery mark's staggered blocks, in one colour and three columns.
  cols: SVG('<path d="M3 4h5v7H3zM3 12.5h5V20H3zM9.5 4h5v10h-5zM9.5 15.5h5V20h-5zM16 4h5v5h-5zM16 10.5h5V20h-5z"/>'),
  wide: SVG(`<rect x="2.5" y="6.5" width="19" height="11" rx="2" ${LINE}/><path d="M7 12h10M9.5 9.5 7 12l2.5 2.5M14.5 9.5 17 12l-2.5 2.5" ${LINE}/>`),
  nsfw: '<b>NSFW</b>',                                // a word: no icon says this better. Lit = shown unblurred
  prev: SVG(`<path d="M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.3l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1" ${LINE}/>`),
  autoall: SVG(`<rect x="3" y="4.5" width="18" height="15" rx="3" ${LINE}/><path d="M10 8.5v7l6-3.5z"/>`),
  gauto: SVG(`<rect x="7.5" y="7.5" width="13.5" height="12" rx="2" ${LINE}/><path d="M4 15.5V6.5a2 2 0 012-2h10.5" ${LINE}/><path d="M12.5 10.5v6l4.5-3z"/>`),
  // Drawn like gauto beside it: a frame, with the direction of travel inside.
  ascroll: SVG(`<rect x="4.5" y="3.5" width="15" height="17" rx="2" ${LINE}/><path d="M8.7 8.6l3.3 3.3 3.3-3.3M8.7 13l3.3 3.3 3.3-3.3" ${LINE}/>`),
  saveFeed: SVG(`<path d="M7 4h10v16l-5-3.5L7 20z" ${LINE}/><path d="M12 7.5v5M9.5 10h5" ${LINE}/>`),
  delFeed: SVG(`<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7" ${LINE}/>`),
  refresh: SVG(`<path d="M20 12a8 8 0 11-2.3-5.6" ${LINE}/><path d="M20 4.5v4.5h-4.5" ${LINE}/>`),
};
