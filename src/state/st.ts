// Runtime state shared between the files. S (state/S.ts) holds the feed that is loaded;
// everything else that changes while the script runs is here.
export const st = {
  // core
  // Sites with a Trusted Types policy reject plain strings as HTML.
  ttPolicy: undefined as any,

  // update
  // The update address is opened in this tab. A script manager takes a .user.js address
  // over and shows its install page in a tab of its own, so this page stays; opening a new
  // tab here as well left an empty one behind to close. Coming back to this tab after the
  // install reloads it once, so the new version is the one running.
  updateAsked: false,

  // state
  colN: 0,   // current column count
  colW: 0,   // current column width in px
  colH: [] as any[],   // running height of each column
  lbIdx: -1,
  galleryTimer: null as any,
  scoreEl: null as any,   // the score between the vote arrows in the lightbox

  // video
  // Tiles
  /* ---- video helpers (with companion audio for v.redd.it) ---- */
  live: new Set<any>(),
  // Reddit's own .json, read with the session. Reddit may refuse the page's request (403)
  // and still answer the same one made by the userscript manager, which carries the
  // cookies but not the page's fetch headers. Once that happens the page is not asked again.
  viaGM: false,
  // media.redgifs.com answers 403 to any request with a reddit.com Referer, and a <video> on
  // this page always sends one. GM_xmlhttpRequest sends none, so the file is downloaded that
  // way and played from a blob: URL. A few recent files are kept for revisits.
  rgFiles: new Map<any, any>(),

  // tiles
  // Starting a video costs a request and a decoder, so a tile has to stay on screen for a
  // moment first: tiles that only fly past during a fast scroll never start.
  io: undefined as any,
  // Tile pictures load one and a half screens ahead of the scroll. The browser's own lazy
  // loading does not reliably look ahead inside a nested scroller, so pictures popped in late.
  lazy: undefined as any,
  // A tab that is not showing does nothing: no playing video, no timers, no requests.
  // Everything picks up where it was when the tab is shown again.
  bgPaused: null as any,
  // Stepping a multi-image tile by hand stops its own slideshow, so the picture you chose
  // stays. It runs again once the tile leaves the screen or another item gets the attention
  // (pointer over another tile, another tile stepped, another item opened).
  heldTile: null as any,
  reflow: undefined as any,

  // header/sound
  // The lightbox sound button. Mouse: a click mutes / unmutes; holding it (or dragging off it)
  // opens the slider, and moving up or down while held sets the volume. Touch: a tap opens
  // the slider, a tap on the button while it is open mutes / unmutes.
  volHold: null as any,
  volSkip: false,
  volTouch: false,
  volDrag: false,

  // header/autoscroll
  scrollRAF: null as any,
  scrollLast: 0,
  scrollFrac: 0,
  scrollHold: false,

  // fab
  fabDrag: null as any,
  fabDragged: false,

  // grid
  fillQueued: false,
  resizeTimer: undefined as any,
  lastGridW: 0,

  // lightbox
  navWatch: undefined as any,
  // On a picture or a video: a double click / double tap zooms in on that spot (dragging then pans), a
  // third one, or a click beside the picture, goes back to the whole picture. Taps are
  // counted here because not every browser counts them for touch. While zoomed the stage
  // holds the pointer, so the click is reported on the stage: go by where it landed.
  taps: 0,
  tapAt: 0,
  tapX: 0,
  tapY: 0,

  // lightbox/toolbar
  lbFull: false,
  fsByUs: false,
  // Z flips between filling the screen and whichever mode you were on before.
  lastFit: undefined as any,
  // In fullscreen the toolbar, caption and arrows fade out after a pause and return on movement.
  idleTimer: undefined as any,

  // lightbox/zoom
  zoom: 1,
  panX: 0,
  panY: 0,
  drag: null as any,
  panned: false,
  wheelSum: 0,
  wheelAt: 0,
  stepAt: 0,

  // lightbox/videobar
  vcRaf: 0,
  vcShown: null as any,
  vcDrag: false,
  seekW: 0,
  seekPx: -1,
  nowS: -1,
  durS: -1,

  // lightbox/zoom
  zoomWheelAt: -1e9,
  // Two fingers zoom the media, not the page (touch-action on .lb keeps the browser's own
  // pinch out). The spot between the fingers stays put and follows them.
  pinch: null as any,

  // lightbox/touch
  touch: null as any,
  // A swipe that starts at the left / right edge of the screen and moves inwards goes back /
  // forward through the gallery pages visited, in the grid and in the expanded view. Only
  // when there is such a page; otherwise the touch is an ordinary one.
  edge: null as any,

  // gallery
  // Open / close
  // A plugin may have the page hidden while the gallery is up (site.hidePage).
  pageHidden: false,
  pageScroll: 0,
  // While the gallery is open, Back must not leave the page. The open gallery sits on a
  // history entry of its own (same address, marked in its state); a Back off that entry
  // lands on the same page underneath, and the entry is put straight back.
  // Browsers skip such an entry on Back until the page has been clicked, tapped or typed in.
  guardKey: '',

  // plugins/sites/reddit/actions
  modhash: null as any,
  toastTimer: undefined as any,

  // plugins/sites/reddit/comments
  cmtCache: new Map<any, any>(),   // post name + sort -> rendered thread
  cmtPost: null as any,

  // plugins/sites/reddit/report
  /* ---- report ---- */
  reportPost: null as any,

  // plugins/sites/generic
  // Plugin: any site, part 2. Loading (see scan / pickGrid above). Three sources,
  // tried in order: what the page shows now, what its own infinite scroll
  // adds when the page underneath is scrolled, and its "next page" link.
  G: null as any,
  pageVideo: new Map<any, any>(),   // detail page -> promise of its video file ('' when it has none)
  videoFrom: new Map<any, any>(),   // video file -> the page it was found on

  // gallery
  site: undefined as any,
  // Reddit navigates without reloading, so watch for URL changes (including Back/Forward).
  lastHref: undefined as any,
  lastKey: undefined as any,
  navTimer: null as any,

  // startup
  // Start. Reddit gets the gallery at once. Any other site gets nothing
  // but a key listener and one look for a media grid, until it is needed.
  gallery: null as any,
};
