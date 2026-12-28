// ==UserScript==
// @name         Web Gallery View
// @namespace    https://github.com/realteamnet/RedditGallery
// @description  Show a page's pictures, GIFs and videos as a media gallery with infinite scroll and a lightbox. Works best-effort on any site you enable it for, with full support for Reddit (posts, votes, comments, saved feeds).
// @homepageURL  https://github.com/realteamnet/RedditGallery
// @downloadURL  https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js
// @updateURL    https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js
// @match        *://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_info
// ==/UserScript==
// The header above is copied to the top of dist/WebGalleryView.user.js by build.mjs,
// which adds @version from package.json.
import { startUp } from './startup/startUp';

startUp();
