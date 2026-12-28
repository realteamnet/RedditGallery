// State
export const S = {
  path: '',                       // e.g. "/r/pics/top" or "/user/me/m/myfeed"; '' = front page
  query: new URLSearchParams(),
  after: null,
  loading: false,
  done: false,
  gen: 0,                         // bumps on every reset so stale fetches are ignored
  seen: new Set<any>(),
  media: new Set<any>(),               // signatures of the media already shown, so reposts appear once
  dupes: 0,
  all: [],                        // every post that has media, before the type filter is applied
  tiles: [],
  slides: [],                     // flat list of every viewable item (galleries expand here)
  emptyStreak: 0,
  href: null,
  restore: null,                  // { id, pos } the lightbox should reopen on after a reload
  restoreTries: 0,
};
