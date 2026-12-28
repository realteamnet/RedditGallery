import { SVG } from './SVG';

export const LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

const THIN = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const RING = `<circle cx="12" cy="12" r="9.6" ${THIN}/>`;
const SPEAKER = '<path d="M6.6 10.2h2.3l2.9-2.5v8.6l-2.9-2.5H6.6z"/>';

export const TB_ICON = {
  // A speaker in a circle, three states made to differ in shape and colour, not only in a
  // detail: sound on is a solid disc (accent colour, the speaker cut out of it), muted an
  // outline with a red x, no audio a dashed outline struck through (and dimmed by .none).
  // .ko, .x: styles/_mediabar.scss.
  sound: SVG(`<circle cx="12" cy="12" r="10.6"/><path class="ko" d="M6.2 10h2.5l3.3-2.9v9.8L8.7 14H6.2z"/><path class="ko" d="M14.6 9.2a3.9 3.9 0 010 5.6M16.6 7.2a6.7 6.7 0 010 9.6" fill="none" stroke-width="1.7" stroke-linecap="round"/>`),
  muted: SVG(`${RING}${SPEAKER}<path class="x" d="M14 9.8l4 4.4m0-4.4l-4 4.4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`),
  nosound: SVG(`<circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3.2 2.8"/><path d="M8.2 10.2h2.3l2.9-2.5v8.6l-2.9-2.5H8.2z"/><path d="M5.3 5.3l13.4 13.4" ${THIN}/>`),
  fitScreen: SVG(`<rect x="3" y="5" width="18" height="14" rx="2" ${LINE}/><rect x="9" y="8" width="6" height="8" rx="1"/>`),
  fitWidth: SVG(`<rect x="3" y="5" width="18" height="14" rx="2" ${LINE}/><path d="M7 12h10M9 9.5 6.5 12 9 14.5M15 9.5l2.5 2.5-2.5 2.5" ${LINE}/>`),
  loop: SVG(`<path d="M4 12a6 6 0 016-6h7M20 12a6 6 0 01-6 6H7" ${LINE}/><path d="M15 3l3 3-3 3M9 21l-3-3 3-3" ${LINE}/>`),
};

export const OPT_ICON = {
  cols: SVG('<rect x="3" y="4" width="4.6" height="16" rx="1.2"/><rect x="9.7" y="4" width="4.6" height="16" rx="1.2"/><rect x="16.4" y="4" width="4.6" height="16" rx="1.2"/>'),
  wide: SVG(`<rect x="2.5" y="6.5" width="19" height="11" rx="2" ${LINE}/><path d="M7 12h10M9.5 9.5 7 12l2.5 2.5M14.5 9.5 17 12l-2.5 2.5" ${LINE}/>`),
  nsfw: '<b>Blur NSFW</b>',                           // words: no icon says this better
  prev: SVG(`<path d="M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.3l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1" ${LINE}/>`),
  autoall: SVG(`<rect x="3" y="4.5" width="18" height="15" rx="3" ${LINE}/><path d="M10 8.5v7l6-3.5z"/>`),
  gauto: SVG(`<rect x="7.5" y="7.5" width="13.5" height="12" rx="2" ${LINE}/><path d="M4 15.5V6.5a2 2 0 012-2h10.5" ${LINE}/><path d="M12.5 10.5v6l4.5-3z"/>`),
  gms: SVG(`<circle cx="12" cy="12" r="8.5" ${LINE}/><path d="M12 7.5V12l3 2" ${LINE}/>`),
  ascroll: SVG(`<path d="M6.5 5.5 12 11l5.5-5.5M6.5 12.5 12 18l5.5-5.5" ${LINE}/>`),
  saveFeed: SVG(`<path d="M7 4h10v16l-5-3.5L7 20z" ${LINE}/><path d="M12 7.5v5M9.5 10h5" ${LINE}/>`),
  delFeed: SVG(`<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7" ${LINE}/>`),
  refresh: SVG(`<path d="M20 12a8 8 0 11-2.3-5.6" ${LINE}/><path d="M20 4.5v4.5h-4.5" ${LINE}/>`),
};
