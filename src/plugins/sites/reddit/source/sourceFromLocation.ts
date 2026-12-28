/* ================================================================== *
 *  Plugin: reddit.com
 *  Feeds from Reddit's JSON listings, media extraction, post actions,
 *  comments, and a Gallery button in Reddit's own sort bar.
 *  Still in the base and Reddit-aware: the v.redd.it audio and Redgifs
 *  handling in the video helpers, and the feed / sort header controls.
 * ================================================================== */
// Source handling (what are we showing?)
export function sourceFromLocation() {
  return { path: location.pathname.replace(/\/+$/, ''), query: new URLSearchParams(location.search) };
}
