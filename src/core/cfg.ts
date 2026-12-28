import { store } from './store';

export const cfg = {
  columns: store.get('columns', 0),        // 0 = auto
  blurNsfw: store.get('blurNsfw', true),
  filter: store.get('filter', 'all'),            // all | videos | animated | gifs | pictures
  fit: store.get('fit', 'contain'),              // lightbox sizing: contain | fit | fill | width | actual
  speed: store.get('speed', 1),                  // lightbox video playback speed
  loop: store.get('loop', true),                 // lightbox video looping
  caption: store.get('caption', true),           // lightbox caption visible
  wide: true,                              // landscape items span two columns. Always on while its toggle (#wide) is
                                           // hidden; to bring the choice back: store.get('wide', true)
  previews: true,                          // include link posts that only have a preview image. Always on while its
                                           // toggle (#prev) is hidden; to bring the choice back: store.get('previews', true)
  muted: true,                             // global mute for every video. Every page starts muted: the choice
                                           // lasts until the page is left and is not stored
  autoplayAll: store.get('autoplayAll', true),   // play every visible video/GIF tile at once
  galleryAuto: store.get('galleryAuto', true),   // auto-cycle multi-image posts
  galleryMs: store.get('galleryMs', 1333),       // milliseconds between gallery images
  barUp: store.get('barUp', false),              // header collapsed to a single line
  autoScroll: store.get('autoScroll', false),    // creep down the grid on its own
  scrollSpeed: store.get('scrollSpeed', 60),     // pixels per second
  volume: store.get('volume', 1),                // 0-1, every video; the mute switch is separate
  feeds: store.get('feeds', {}),           // { name: "r/pics+aww" | "user/me/m/myfeed" }
  cmtSort: store.get('cmtSort', 'confidence'),   // comment order in the comments panel ("confidence" = best)
};
