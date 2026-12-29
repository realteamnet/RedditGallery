// ==UserScript==
// @name         Web Gallery View
// @namespace    https://github.com/realteamnet/RedditGallery
// @version      0.1.20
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

(() => {
  // src/core/store.ts
  var store = {
    get(k, d) {
      try {
        const v = GM_getValue(k);
        return v === void 0 ? d : v;
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        GM_setValue(k, v);
      } catch {
      }
    }
  };

  // src/core/cfg.ts
  var cfg = {
    columns: store.get("columns", 0),
    // 0 = auto
    blurNsfw: store.get("blurNsfw", true),
    filter: store.get("filter", "all"),
    // all | videos | animated | gifs | pictures
    fit: store.get("fit", "contain"),
    // lightbox sizing: contain | fit | fill | width | actual
    speed: store.get("speed", 1),
    // lightbox video playback speed
    loop: store.get("loop", true),
    // lightbox video looping
    caption: store.get("caption", true),
    // lightbox caption visible
    wide: true,
    // landscape items span two columns. Always on while its toggle (#wide) is
    // hidden; to bring the choice back: store.get('wide', true)
    previews: true,
    // include link posts that only have a preview image. Always on while its
    // toggle (#prev) is hidden; to bring the choice back: store.get('previews', true)
    muted: true,
    // global mute for every video. Every page starts muted: the choice
    // lasts until the page is left and is not stored
    autoplayAll: store.get("autoplayAll", true),
    // play every visible video/GIF tile at once
    galleryAuto: store.get("galleryAuto", true),
    // auto-cycle multi-image posts
    galleryMs: store.get("galleryMs", 1333),
    // milliseconds between gallery images
    barUp: store.get("barUp", false),
    // header collapsed to a single line
    autoScroll: store.get("autoScroll", false),
    // creep down the grid on its own
    scrollSpeed: store.get("scrollSpeed", 60),
    // pixels per second
    volume: store.get("volume", 1),
    // 0-1, every video; the mute switch is separate
    feeds: store.get("feeds", {}),
    // { name: "r/pics+aww" | "user/me/m/myfeed" }
    cmtSort: store.get("cmtSort", "confidence")
    // comment order in the comments panel ("confidence" = best)
  };

  // src/core/constants.ts
  var REDDIT = /(^|\.)reddit\.com$/i.test(location.hostname);
  var SAVED = [...Object.keys(cfg), "galleryPages", "fabPos", "sites", "fabOff"];
  var SITE = REDDIT ? "reddit.com" : location.hostname.replace(/^www\./i, "").toLowerCase();
  var JUST_ON = "wg:just-on";
  var HANDOFF = "#rg-gallery";
  var IGNORED_PARAMS = /^(rdt|utm_.+|ref|ref_source|ref_campaign|share_id|correlation_id|context|\$deep_link)$/i;

  // src/core/siteOn.ts
  function siteOn() {
    const v = store.get("sites", {})?.[SITE];
    return v === void 0 ? REDDIT : !!v;
  }

  // src/core/keyOf.ts
  function keyOf(u) {
    const q = new URLSearchParams(u.search);
    for (const k of [...q.keys()]) if (IGNORED_PARAMS.test(k)) q.delete(k);
    const qs = q.toString();
    return u.pathname.replace(/\/+$/, "").toLowerCase() + (qs ? "?" + qs : "");
  }

  // src/core/pageKey.ts
  function pageKey() {
    return keyOf(location);
  }

  // src/plugins/sites/reddit/source/feedKey.ts
  function feedKey() {
    const m = /^\/(?:(r\/[^/]+)|(?:user|u)\/([^/]+\/m\/[^/]+))(?:\/(?:hot|new|top|rising|controversial|best))?\/?$/i.exec(location.pathname);
    return m ? (m[1] || "user/" + m[2]).toLowerCase() : "";
  }

  // src/core/memKey.ts
  function memKey() {
    return REDDIT ? feedKey() || pageKey() || "/" : location.host + (pageKey() || "/");
  }

  // src/core/pageMem.ts
  var pageMem = {
    list: () => store.get("galleryPages", []),
    has(k) {
      return this.list().includes(k);
    },
    add(k) {
      store.set("galleryPages", [...this.list().filter((x) => x !== k), k].slice(-500));
    },
    del(k) {
      if (this.has(k)) store.set("galleryPages", this.list().filter((x) => x !== k));
    }
  };

  // src/plugins/sites/generic/scan/fabOff.ts
  function fabOff() {
    return store.get("fabOff", []).includes(location.host);
  }

  // src/plugins/sites/generic/scan/pickGrid.ts
  function pickGrid(found, sigs = /* @__PURE__ */ new Set()) {
    if (found.top >= 6) {
      for (const [sig, n] of found.groups) if (n >= 4) sigs.add(sig);
    }
    const grid = found.items.filter((c) => sigs.has(c.sig));
    return grid.length ? grid : found.items.filter((c) => c.known && Math.min(c.w, c.h) >= 200);
  }

  // src/plugins/sites/generic/scan/abs.ts
  function abs(u, base) {
    if (!u) return "";
    try {
      const x = new URL(u, base);
      return /^https?:$/.test(x.protocol) ? x.href : "";
    } catch {
      return "";
    }
  }

  // src/plugins/sites/generic/scan/biggestInSrcset.ts
  function biggestInSrcset(set, base) {
    let best = "", score = 0;
    for (const part of (set || "").split(/,\s+/)) {
      const [u, d] = part.trim().split(/\s+/);
      const n = parseFloat(d) || 1;
      if (u && n >= score) {
        score = n;
        best = u;
      }
    }
    return best ? abs(best, base) : "";
  }

  // src/plugins/sites/generic/scan/constants.ts
  var IMG_EXT = /\.(jpe?g|png|gif|webp|avif|bmp)(?:[?#]|$)/i;
  var VID_EXT = /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i;
  var GIF_EXT = /\.gif(?:[?#]|$)/i;
  var LAZY_ATTRS = ["data-src", "data-original", "data-lazy-src", "data-lazy", "data-full", "data-large", "data-url"];
  var A_MEDIA = [".jp", ".png", ".gif", ".webp", ".avif", ".mp4", ".webm"].map((x) => `a[href*="${x}" i]`).join(",");
  var PAGE_CHROME = '#wg-host,header,nav,footer,[role="navigation"],[role="banner"]';

  // src/plugins/sites/generic/scan/previewOf.ts
  function previewOf(n, a, base) {
    const stop = a ? a.parentElement : null;
    for (let p = n, i = 0; p && p.nodeType === 1 && i < 4; p = p.parentElement, i++) {
      for (const at of p.attributes) if (at.name.startsWith("data-") && VID_EXT.test(at.value)) return abs(at.value, base);
      if (p === stop) break;
    }
    return "";
  }

  // src/plugins/sites/generic/scan/sigOf.ts
  function sigOf(n) {
    const out = [];
    for (let p = n.parentElement, i = 0; p && p.nodeType === 1 && i < 3; p = p.parentElement, i++) {
      out.push(p.tagName + "." + (p.classList[0] || "").replace(/\d+/g, "#"));
    }
    return out.join("<");
  }

  // src/plugins/sites/generic/scan/unsized.ts
  function unsized(u) {
    return u.replace(/-\d{2,4}x\d{2,4}(\.(?:jpe?g|png|webp|gif))(?=$|[?#])/i, "$1");
  }

  // src/plugins/sites/generic/scan/scan.ts
  function scan(doc, base, live) {
    const items = [], taken = /* @__PURE__ */ new Set();
    const add = (node, it) => {
      if (!it.src || taken.has(node)) return;
      taken.add(node);
      items.push({ node, sig: sigOf(node), ...it });
    };
    const size = (n) => {
      const r = live ? n.getBoundingClientRect() : { width: 0, height: 0 };
      const w = n.naturalWidth || n.videoWidth || +n.getAttribute("width") || r.width || 0;
      const h = n.naturalHeight || n.videoHeight || +n.getAttribute("height") || r.height || 0;
      return { w, h, shown: Math.min(r.width, r.height) };
    };
    const tiny = (d) => d.w && d.h && Math.min(d.w, d.h) < 90 || d.shown && d.shown < 60;
    const linkOf = (n) => {
      const a = n.closest("a[href]");
      return a ? [a, abs(a.getAttribute("href"), base)] : [null, ""];
    };
    for (const n of doc.querySelectorAll("img")) {
      if (n.closest(PAGE_CHROME)) continue;
      const d = size(n);
      if (tiny(d)) continue;
      const lazy = LAZY_ATTRS.map((k) => n.getAttribute(k)).find(Boolean);
      const big = biggestInSrcset(n.getAttribute("srcset") || n.getAttribute("data-srcset"), base);
      const thumb = abs(lazy || n.currentSrc || n.getAttribute("src") || "", base) || big;
      const [a, href] = linkOf(n);
      const direct = IMG_EXT.test(href) || VID_EXT.test(href) ? href : "";
      const preview = direct ? "" : previewOf(n, a, base);
      const src = direct || preview || big || unsized(thumb);
      if (!src || /\.svg(?:[?#]|$)/i.test(src)) continue;
      const video = VID_EXT.test(src);
      add(a || n, {
        type: video ? "video" : "image",
        src,
        thumb: thumb || (video ? "" : src),
        w: d.w,
        h: d.h,
        known: !!(d.w && d.h),
        link: direct ? "" : href,
        tile: preview,
        animated: GIF_EXT.test(src),
        gif: GIF_EXT.test(src),
        title: n.getAttribute("alt") || n.getAttribute("title") || a?.getAttribute("title") || a?.getAttribute("aria-label") || ""
      });
    }
    for (const n of doc.querySelectorAll("video")) {
      if (n.closest(PAGE_CHROME)) continue;
      const d = size(n);
      if (d.shown && d.shown < 60) continue;
      const src = abs(n.currentSrc || n.getAttribute("src") || n.querySelector("source[src]")?.getAttribute("src") || "", base);
      const poster = abs(n.getAttribute("poster") || "", base);
      const [, href] = linkOf(n);
      const title = n.getAttribute("title") || n.getAttribute("aria-label") || "";
      if (src) add(n, { type: "video", src, thumb: poster, w: d.w, h: d.h, known: !!(d.w && d.h), link: href, title });
      else if (poster) add(n, { type: "image", src: poster, thumb: poster, w: d.w, h: d.h, known: !!(d.w && d.h), link: href || base, external: true, title });
    }
    for (const a of doc.querySelectorAll(A_MEDIA)) {
      if (a.closest(PAGE_CHROME) || a.querySelector("img,video")) continue;
      const href = abs(a.getAttribute("href"), base);
      const video = VID_EXT.test(href);
      if (!video && !IMG_EXT.test(href)) continue;
      const styled = a.matches('[style*="background-image"]') ? a : a.querySelector('[style*="background-image"]');
      const bg = /url\(["']?([^"')]+)/.exec(styled?.getAttribute("style") || "")?.[1];
      const d = size(a);
      if (!bg && !(d.shown >= 60)) continue;
      add(a, {
        type: video ? "video" : "image",
        src: href,
        thumb: bg ? abs(bg, base) : video ? "" : href,
        w: d.w,
        h: d.h,
        known: !!(d.w && d.h),
        link: "",
        animated: GIF_EXT.test(href),
        gif: GIF_EXT.test(href),
        title: a.getAttribute("title") || a.textContent.trim().slice(0, 120)
      });
    }
    items.sort((x, y) => x.node.compareDocumentPosition(y.node) & 2 ? 1 : -1);
    const groups = /* @__PURE__ */ new Map();
    for (const c of items) groups.set(c.sig, (groups.get(c.sig) || 0) + 1);
    return { items, groups, top: Math.max(0, ...groups.values()) };
  }

  // src/startup/menu.ts
  function menu(label, fn) {
    try {
      GM_registerMenuCommand(label, fn);
    } catch {
    }
  }

  // src/core/tabPages.ts
  var tabPages = /* @__PURE__ */ (() => {
    const KEY = "rg:handoff-pages";
    let mem = /* @__PURE__ */ new Set();
    const read = () => {
      try {
        const v = sessionStorage.getItem(KEY);
        return new Set(v ? JSON.parse(v) : []);
      } catch {
        return mem;
      }
    };
    const write = (set) => {
      mem = set;
      try {
        sessionStorage.setItem(KEY, JSON.stringify([...set].slice(-200)));
      } catch {
      }
    };
    return {
      has: (k) => read().has(k),
      add(k) {
        const set = read();
        set.add(k);
        write(set);
      },
      del(k) {
        const set = read();
        if (set.delete(k)) write(set);
      }
    };
  })();

  // src/state/st.ts
  var st = {
    // core
    // Sites with a Trusted Types policy reject plain strings as HTML.
    ttPolicy: void 0,
    // update
    // The update address is opened in this tab. A script manager takes a .user.js address
    // over and shows its install page in a tab of its own, so this page stays; opening a new
    // tab here as well left an empty one behind to close. Coming back to this tab after the
    // install reloads it once, so the new version is the one running.
    updateAsked: false,
    // state
    colN: 0,
    // current column count
    colW: 0,
    // current column width in px
    colH: [],
    // running height of each column
    lbIdx: -1,
    galleryTimer: null,
    scoreEl: null,
    // the score between the vote arrows in the lightbox
    // video
    // Tiles
    /* ---- video helpers (with companion audio for v.redd.it) ---- */
    live: /* @__PURE__ */ new Set(),
    // Reddit's own .json, read with the session. Reddit may refuse the page's request (403)
    // and still answer the same one made by the userscript manager, which carries the
    // cookies but not the page's fetch headers. Once that happens the page is not asked again.
    viaGM: false,
    // media.redgifs.com answers 403 to any request with a reddit.com Referer, and a <video> on
    // this page always sends one. GM_xmlhttpRequest sends none, so the file is downloaded that
    // way and played from a blob: URL. A few recent files are kept for revisits.
    rgFiles: /* @__PURE__ */ new Map(),
    // tiles
    // Starting a video costs a request and a decoder, so a tile has to stay on screen for a
    // moment first: tiles that only fly past during a fast scroll never start.
    io: void 0,
    // Tile pictures load one and a half screens ahead of the scroll. The browser's own lazy
    // loading does not reliably look ahead inside a nested scroller, so pictures popped in late.
    lazy: void 0,
    // A tab that is not showing does nothing: no playing video, no timers, no requests.
    // Everything picks up where it was when the tab is shown again.
    bgPaused: null,
    // Stepping a multi-image tile by hand stops its own slideshow, so the picture you chose
    // stays. It runs again once the tile leaves the screen or another item gets the attention
    // (pointer over another tile, another tile stepped, another item opened).
    heldTile: null,
    reflow: void 0,
    // header/sound
    // The lightbox sound button. Mouse: a click mutes / unmutes; holding it (or dragging off it)
    // opens the slider, and moving up or down while held sets the volume. Touch: a tap opens
    // the slider, a tap on the button while it is open mutes / unmutes.
    volHold: null,
    volSkip: false,
    volTouch: false,
    volDrag: false,
    // header/autoscroll
    scrollRAF: null,
    scrollLast: 0,
    scrollFrac: 0,
    scrollHold: false,
    // fab
    fabDrag: null,
    fabDragged: false,
    // grid
    fillQueued: false,
    resizeTimer: void 0,
    lastGridW: 0,
    // lightbox
    navWatch: void 0,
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
    // In fullscreen the toolbar, caption and arrows fade out after a pause and return on movement.
    idleTimer: void 0,
    // lightbox/zoom
    zoom: 1,
    panX: 0,
    panY: 0,
    drag: null,
    panned: false,
    wheelSum: 0,
    wheelAt: 0,
    stepAt: 0,
    // lightbox/videobar
    vcRaf: 0,
    vcShown: null,
    vcDrag: false,
    seekW: 0,
    seekPx: -1,
    nowS: -1,
    durS: -1,
    // lightbox/zoom
    zoomWheelAt: -1e9,
    // Two fingers zoom the media, not the page (touch-action on .lb keeps the browser's own
    // pinch out). The spot between the fingers stays put and follows them.
    pinch: null,
    // lightbox/touch
    touch: null,
    // A swipe that starts at the left / right edge of the screen and moves inwards goes back /
    // forward through the gallery pages visited, in the grid and in the expanded view. Only
    // when there is such a page; otherwise the touch is an ordinary one.
    edge: null,
    // gallery
    // Open / close
    // A plugin may have the page hidden while the gallery is up (site.hidePage).
    pageHidden: false,
    pageScroll: 0,
    // While the gallery is open, Back must not leave the page. The open gallery sits on a
    // history entry of its own (same address, marked in its state); a Back off that entry
    // lands on the same page underneath, and the entry is put straight back.
    // Browsers skip such an entry on Back until the page has been clicked, tapped or typed in.
    guardKey: "",
    // plugins/sites/reddit/actions
    modhash: null,
    toastTimer: void 0,
    // plugins/sites/reddit/comments
    cmtCache: /* @__PURE__ */ new Map(),
    // post name + sort -> rendered thread
    cmtPost: null,
    // plugins/sites/reddit/report
    /* ---- report ---- */
    reportPost: null,
    // plugins/sites/generic
    // Plugin: any site, part 2. Loading (see scan / pickGrid above). Three sources,
    // tried in order: what the page shows now, what its own infinite scroll
    // adds when the page underneath is scrolled, and its "next page" link.
    G: null,
    pageVideo: /* @__PURE__ */ new Map(),
    // detail page -> promise of its video file ('' when it has none)
    videoFrom: /* @__PURE__ */ new Map(),
    // video file -> the page it was found on
    // gallery
    site: void 0,
    // Reddit navigates without reloading, so watch for URL changes (including Back/Forward).
    lastHref: void 0,
    lastKey: void 0,
    navTimer: null,
    // startup
    // Start. Reddit gets the gallery at once. Any other site gets nothing
    // but a key listener and one look for a media grid, until it is needed.
    gallery: null
  };

  // src/ui/dom.ts
  var dom = {};

  // src/fab/fabDrop.ts
  function fabDrop() {
    const d = st.fabDrag;
    st.fabDrag = null;
    dom.fab.classList.remove("drag");
    if (!d?.pos) return;
    st.fabDragged = true;
    store.set("fabPos", d.pos);
  }

  // src/util/clamp.ts
  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  // src/fab/placeFab.ts
  function placeFab(p = store.get("fabPos", null) || { x: 0.5, y: 0 }) {
    dom.fab.classList.toggle("free", p.y > 0);
    dom.fab.style.left = clamp(p.x, 0.06, 0.94) * 100 + "%";
    dom.fab.style.top = p.y > 0 ? `min(${p.y * 100}%, calc(100% - 44px))` : "0";
  }

  // src/core/tabFocus.ts
  var tabFocus = /* @__PURE__ */ (() => {
    const KEY = "rg:gallery-focus";
    let mem = {};
    const read = () => {
      try {
        return JSON.parse(sessionStorage.getItem(KEY) || "{}");
      } catch {
        return mem;
      }
    };
    const write = (o) => {
      mem = o;
      try {
        sessionStorage.setItem(KEY, JSON.stringify(o));
      } catch {
      }
    };
    return {
      get: (k) => read()[k] || null,
      set(k, v) {
        const o = read();
        delete o[k];
        o[k] = v;
        for (const old of Object.keys(o).slice(0, -50)) delete o[old];
        write(o);
      },
      del(k) {
        const o = read();
        if (k in o) {
          delete o[k];
          write(o);
        }
      }
    };
  })();

  // src/gallery/coverPage.ts
  function coverPage(on) {
    if (on === st.pageHidden) return;
    st.pageHidden = on;
    if (on) {
      st.pageScroll = scrollY;
      if (st.site.hidePage) document.body.style.display = "none";
    } else {
      if (st.site.hidePage) document.body.style.display = "";
      scrollTo(0, st.pageScroll);
    }
  }

  // src/gallery/syncFab.ts
  function syncFab() {
    dom.fab.hidden = dom.app.classList.contains("open") || st.site.fabHidden();
  }

  // src/header/sound/showVol.ts
  function showVol(on) {
    dom.volPop.hidden = !on;
  }

  // src/lightbox/zoom/media.ts
  function media() {
    return dom.stage.querySelector("img:not(.ghost),video:not(.ghost)");
  }

  // src/lightbox/zoom/drawZoom.ts
  function drawZoom() {
    const m = media();
    if (m && st.zoom !== 1) {
      if (!dom.stage.classList.contains("zoomed")) {
        st.panX -= dom.stage.scrollLeft;
        st.panY -= dom.stage.scrollTop;
      }
      const lim = (pan, at, size, view) => size > view ? clamp(pan, view - size - at, -at) : clamp(pan, -at, view - size - at);
      st.panX = lim(st.panX, m.offsetLeft, m.offsetWidth * st.zoom, dom.stage.clientWidth);
      st.panY = lim(st.panY, m.offsetTop, m.offsetHeight * st.zoom, dom.lb.clientHeight - dom.stage.offsetTop);
    }
    if (m) m.style.transform = st.zoom === 1 ? "" : `translate(${st.panX}px,${st.panY}px) scale(${st.zoom})`;
    dom.stage.classList.toggle("zoomed", st.zoom !== 1);
  }

  // src/lightbox/zoom/resetZoom.ts
  function resetZoom() {
    st.zoom = 1;
    st.panX = 0;
    st.panY = 0;
    st.drag = null;
    dom.stage.classList.remove("panning");
    drawZoom();
  }

  // src/video/killVideo.ts
  function killVideo(v) {
    st.live.delete(v);
    v.pause();
    v.remove();
    v.removeAttribute("src");
    v.load();
    if (v._audio) {
      v._audio.pause();
      v._audio.removeAttribute("src");
      v._audio.load();
    }
    if (v._blobUrl) {
      URL.revokeObjectURL(v._blobUrl);
      v._blobUrl = null;
    }
  }

  // src/lightbox/clearStage.ts
  function clearStage() {
    dom.stage.querySelectorAll("video").forEach(killVideo);
    st.navWatch.disconnect();
    st.navWatch.observe(dom.stage);
    dom.stage.replaceChildren();
    dom.stage.classList.remove("sliding");
    resetZoom();
  }

  // src/lightbox/toolbar/exitFs.ts
  function exitFs() {
    return (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  }

  // src/lightbox/toolbar/inFs.ts
  function inFs() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  // src/plugins/sites/reddit/actions/hidePanels.ts
  function hidePanels() {
    dom.reportBox.hidden = true;
  }

  // src/ui/constants.ts
  var ICON = {
    up: '<path d="M12 3l9 10h-5.5v8h-7v-8H3z"/>',
    down: '<path d="M12 21L3 11h5.5V3h7v8H21z"/>',
    comment: '<path d="M4 3h16a2 2 0 012 2v10a2 2 0 01-2 2H9.5L4 21V3z"/>',
    share: '<path d="M14 3v4C7.5 7.6 4 12.2 3 20c2.6-3.8 6.2-5.4 11-5.4V19l7-8z"/>',
    repost: '<path d="M7 7h9v3l5-4.5L16 1v3H5v7h2V7zm10 10H8v-3l-5 4.5L8 23v-3h11v-7h-2v4z"/>',
    follow: '<path d="M12 22a2.2 2.2 0 002.2-2h-4.4A2.2 2.2 0 0012 22zm6.5-6.3V11a6.5 6.5 0 10-13 0v4.7L3.6 18v1h16.8v-1z"/>',
    save: '<path d="M6 2h12a1 1 0 011 1v19l-7-4.2L5 22V3a1 1 0 011-1z"/>',
    hide: '<path d="M12 5.5c5.4 0 9.6 6.5 9.6 6.5s-1.3 2-3.6 3.7l-2.3-2.3A3.8 3.8 0 0012 8.2c-.4 0-.8 0-1.2.2L9 6.6c1-.7 1.9-1.1 3-1.1zM3.1 3.5l17.4 17.4-1.6 1.6-2.9-2.9c-1.3.4-2.6.6-4 .6-5.4 0-9.6-6.5-9.6-6.5.7-1.2 1.9-2.8 3.5-4.2L1.5 5.1z"/>',
    report: '<path d="M5 2v20H3V2h2zm2 1.2h13.5l-3.2 4.6 3.2 4.6H7V3.2z"/>'
  };
  var ACTIONS = [
    { key: "upvote", label: "Upvote", on: "Upvoted", icon: ICON.up },
    { key: "downvote", label: "Downvote", on: "Downvoted", icon: ICON.down, cls: "down" },
    { key: "comment", label: "Comments", icon: ICON.comment },
    { key: "share", label: "Copy link", icon: ICON.share },
    { key: "repost", label: "Crosspost", icon: ICON.repost, menu: true },
    { key: "follow", label: "Follow post", on: "Following", icon: ICON.follow, menu: true },
    { key: "save", label: "Save", on: "Saved", icon: ICON.save, menu: true },
    { key: "hide", label: "Hide", on: "Hidden", icon: ICON.hide, menu: true },
    { key: "report", label: "Report", on: "Reported", icon: ICON.report, menu: true }
  ];
  var REPORT_REASONS = [
    "spam",
    "vote manipulation",
    "personal information",
    "sexualizing minors",
    "harassment",
    "threatening violence",
    "hate",
    "copyright",
    "breaking reddit",
    "other"
  ];

  // src/util/fmt.ts
  function fmt(n) {
    return n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "k" : String(n ?? 0);
  }

  // src/util/plural.ts
  function plural(n, word) {
    return `${fmt(n)} ${word}${n === 1 ? "" : "s"}`;
  }

  // src/plugins/sites/reddit/actions/syncActions.ts
  function syncActions(post) {
    if (!post) return;
    const state = {
      upvote: post.likes === true,
      downvote: post.likes === false,
      follow: !!post._followed,
      save: !!post.saved,
      hide: !!post.hidden,
      report: !!post._reported,
      comment: !dom.cmtBox.hidden
    };
    for (const b of dom.postbar.querySelectorAll(".pa")) {
      const a = ACTIONS.find((x) => x.key === b.dataset.k);
      const on = !!state[a.key];
      b.classList.toggle("on", on);
      const label = a.key === "comment" ? plural(post.num_comments, "comment") : on && a.on ? a.on : a.label;
      b.querySelector(".t").textContent = label;
      b.title = a.key === "comment" ? "Show the comments here (C)" : label;
      b.setAttribute("aria-pressed", String(on));
    }
    if (st.scoreEl) {
      st.scoreEl.textContent = post.hide_score ? "•" : fmt(post.score);
      st.scoreEl.className = "score" + (post.likes === true ? " up" : post.likes === false ? " down" : "");
      st.scoreEl.title = post.hide_score ? "Score hidden for now" : `${post.score} point${post.score === 1 ? "" : "s"}` + (post.upvote_ratio ? `, ${Math.round(post.upvote_ratio * 100)}% upvoted` : "");
    }
  }

  // src/state/S.ts
  var S = {
    path: "",
    // e.g. "/r/pics/top" or "/user/me/m/myfeed"; '' = front page
    query: new URLSearchParams(),
    after: null,
    loading: false,
    done: false,
    gen: 0,
    // bumps on every reset so stale fetches are ignored
    seen: /* @__PURE__ */ new Set(),
    media: /* @__PURE__ */ new Set(),
    // signatures of the media already shown, so reposts appear once
    dupes: 0,
    all: [],
    // every post that has media, before the type filter is applied
    tiles: [],
    slides: [],
    // flat list of every viewable item (galleries expand here)
    emptyStreak: 0,
    href: null,
    restore: null,
    // { id, pos } the lightbox should reopen on after a reload
    restoreTries: 0
  };

  // src/plugins/sites/reddit/comments/closeComments.ts
  function closeComments() {
    if (dom.cmtBox.hidden) return;
    dom.cmtBox.hidden = true;
    dom.lb.classList.remove("cmt");
    st.cmtPost = null;
    syncActions(S.slides[st.lbIdx]?.post);
  }

  // src/tiles/canAutoplay.ts
  function canAutoplay(n) {
    return cfg.autoplayAll && n._vis && !(cfg.blurNsfw && n.classList.contains("nsfw"));
  }

  // src/tiles/syncAutoplay.ts
  function syncAutoplay() {
    for (const t of S.tiles) {
      const n = t.el;
      if (!n._vid) continue;
      if (canAutoplay(n)) n._play();
      else if (!n._hover) n._stop();
    }
  }

  // src/lightbox/closeLb.ts
  function closeLb() {
    if (!dom.lb.classList.contains("open")) return;
    tabFocus.del(pageKey());
    dom.lb.classList.remove("open", "idle");
    showVol(false);
    hidePanels();
    closeComments();
    if (inFs()) {
      try {
        exitFs()?.catch?.(() => {
        });
      } catch {
      }
    }
    clearStage();
    const s = S.slides[st.lbIdx];
    if (s) {
      s.tile._show?.(s.pos);
      const top = dom.grid.offsetTop + parseFloat(s.tile.style.top), view = dom.scroller.scrollTop;
      if (top + parseFloat(s.tile.style.height) <= view || top >= view + dom.scroller.clientHeight) s.tile.scrollIntoView({ block: "center" });
    }
    st.lbIdx = -1;
    syncAutoplay();
  }

  // src/gallery/hideGallery.ts
  function hideGallery() {
    closeLb();
    dom.app.classList.remove("open");
    S.tiles.forEach((t) => t.el._stop?.());
    coverPage(false);
    syncFab();
    document.documentElement.style.overflow = "";
  }

  // src/gallery/onGuard.ts
  function onGuard() {
    return !!history.state?.rgGuard;
  }

  // src/gallery/closeGallery.ts
  function closeGallery() {
    tabPages.del(pageKey());
    pageMem.del(memKey());
    tabFocus.del(pageKey());
    hideGallery();
    if (onGuard()) history.back();
  }

  // src/tiles/refreshVis.ts
  function refreshVis() {
    if (!dom.app.classList.contains("open") || dom.lb.classList.contains("open")) return;
    const view = dom.scroller.getBoundingClientRect();
    if (!view.height) return;
    for (const t of S.tiles) {
      const r = t.el.getBoundingClientRect();
      t.el._vis = r.height > 0 && r.bottom > view.top && r.top < view.bottom;
    }
  }

  // src/tiles/restartGalleryTimer.ts
  function restartGalleryTimer() {
    clearInterval(st.galleryTimer);
    st.galleryTimer = null;
    if (document.hidden || !cfg.galleryAuto || !(cfg.galleryMs >= 200)) return;
    st.galleryTimer = setInterval(() => {
      if (!dom.app.classList.contains("open") || dom.lb.classList.contains("open")) return;
      for (const t of S.tiles) {
        const n = t.el;
        if (n._gallery && n._vis && !n._hover && !n._held) n._step(1);
      }
    }, cfg.galleryMs);
  }

  // src/header/autoscroll/scrollStep.ts
  function scrollStep(t) {
    if (!cfg.autoScroll || !dom.app.classList.contains("open")) {
      st.scrollRAF = null;
      return;
    }
    st.scrollRAF = requestAnimationFrame(scrollStep);
    const dt = st.scrollLast ? (t - st.scrollLast) / 1e3 : 0;
    st.scrollLast = t;
    if (st.scrollHold || dom.lb.classList.contains("open") || dt <= 0 || dt > 0.5) return;
    st.scrollFrac += cfg.scrollSpeed * dt;
    const px = Math.floor(st.scrollFrac);
    if (px < 1) return;
    st.scrollFrac -= px;
    dom.scroller.scrollTop += px;
  }

  // src/header/autoscroll/startScroll.ts
  function startScroll() {
    if (st.scrollRAF || !cfg.autoScroll || !dom.app.classList.contains("open")) return;
    st.scrollLast = 0;
    st.scrollFrac = 0;
    st.scrollRAF = requestAnimationFrame(scrollStep);
  }

  // src/tiles/wake.ts
  function wake() {
    if (document.hidden) return;
    refreshVis();
    syncAutoplay();
    if (!st.galleryTimer) restartGalleryTimer();
    st.scrollHold = false;
    startScroll();
  }

  // src/gallery/pushGuard.ts
  function pushGuard() {
    st.guardKey = pageKey();
    if (onGuard()) return;
    const state = history.state && typeof history.state === "object" ? history.state : null;
    try {
      history.pushState({ ...state, rgGuard: true }, "", location.href);
    } catch {
    }
  }

  // src/grid/constants.ts
  var GAP = 8;
  var ROWS_ON_SCREEN = 3.5;
  var LANDSCAPE = 1.5;
  var MAX_AUTO_COLS = 12;
  var MIN_AUTO_COL = 180;
  var AUTO_BY_ROWS = false;
  var NARROW_COL = 230;
  var WIDE_COL = 300;

  // src/grid/colCountByRows.ts
  function colCountByRows() {
    const w = dom.scroller.clientWidth, h = dom.scroller.clientHeight;
    let best = 1, off = Infinity;
    for (let n = 1; n <= MAX_AUTO_COLS; n++) {
      const colW = (w - GAP * (n - 1)) / n, span2 = n >= 4 ? 2 : 1;
      if (n > 1 && colW < MIN_AUTO_COL) break;
      const tileH = (colW * span2 + GAP * (span2 - 1)) / LANDSCAPE;
      const d = Math.abs((h + GAP) / (tileH + GAP) - ROWS_ON_SCREEN);
      if (d < off) {
        off = d;
        best = n;
      }
    }
    return best;
  }

  // src/grid/colCountByWidth.ts
  function colCountByWidth(odd = false) {
    const w = dom.scroller.clientWidth;
    const n = w < 700 ? clamp(Math.round(w / NARROW_COL), 1, 3) : clamp(Math.round(w / WIDE_COL), 3, 8);
    return odd && n > 2 && n % 2 === 0 ? n - 1 : n;
  }

  // src/grid/colCount.ts
  function colCount() {
    if (cfg.columns) return cfg.columns;
    return AUTO_BY_ROWS && dom.scroller.clientWidth >= 700 && dom.scroller.clientHeight > 0 ? colCountByRows() : colCountByWidth();
  }

  // src/grid/spanFor.ts
  function spanFor(t) {
    return cfg.wide ? Math.min(t.span, 2, Math.max(1, st.colN >> 1)) : 1;
  }

  // src/grid/updateGridHeight.ts
  function updateGridHeight() {
    dom.grid.style.height = S.tiles.length ? Math.max(0, Math.max(...st.colH) - GAP) + "px" : "0px";
  }

  // src/grid/place.ts
  function place(t, updateHeight = true) {
    const want = spanFor(t);
    let span2 = want, bestCol = 0, bestTop = Infinity, bestCost = Infinity;
    for (let s = want; s >= Math.max(1, want - 1); s--) {
      for (let c = 0; c + s <= st.colN; c++) {
        let top = 0, hole = 0;
        for (let k = c; k < c + s; k++) top = Math.max(top, st.colH[k]);
        for (let k = c; k < c + s; k++) hole += top - st.colH[k];
        const cost = top + hole / s + (want - s) * st.colW * 0.4;
        if (cost < bestCost) {
          bestCost = cost;
          bestTop = top;
          bestCol = c;
          span2 = s;
        }
      }
    }
    const w = span2 * st.colW + (span2 - 1) * GAP;
    const h = w * t.ratio;
    Object.assign(t.el.style, {
      left: bestCol * (st.colW + GAP) + "px",
      top: bestTop + "px",
      width: w + "px",
      height: h + "px"
    });
    for (let k = bestCol; k < bestCol + span2; k++) st.colH[k] = bestTop + h + GAP;
    if (t.el.parentNode !== dom.grid) dom.grid.append(t.el);
    if (updateHeight) updateGridHeight();
  }

  // src/grid/layoutCols.ts
  function layoutCols() {
    st.colN = colCount();
    st.colW = (dom.grid.clientWidth - GAP * (st.colN - 1)) / st.colN;
    st.colH = Array.from({ length: st.colN }, () => 0);
    if (!S.tiles.length) dom.grid.replaceChildren();
    S.tiles.forEach((t) => place(t, false));
    updateGridHeight();
  }

  // src/loading/loadMore.ts
  function loadMore() {
    return st.site.load();
  }

  // src/loading/maybeFill.ts
  function maybeFill(auto) {
    if (S.loading || S.done || document.hidden || !dom.app.classList.contains("open")) return;
    if (auto && (S.emptyStreak >= 5 || dom.statusEl.classList.contains("err"))) return;
    const remaining = dom.scroller.scrollHeight - dom.scroller.scrollTop - dom.scroller.clientHeight;
    if (remaining < Math.max(1200, dom.scroller.clientHeight * 1.5)) loadMore();
  }

  // src/plugins/sites/reddit/source/sourceString.ts
  function sourceString() {
    const q = new URLSearchParams(S.query);
    ["sort", "t", "after", "count", "raw_json", "limit"].forEach((k) => q.delete(k));
    const qs = q.toString();
    return S.path.replace(/^\//, "") + (qs ? "?" + qs : "");
  }

  // src/ui/select.ts
  function $(sel) {
    return dom.root.querySelector(sel);
  }

  // src/header/renderFeeds.ts
  function renderFeeds(selected = "") {
    const sel = $("#feeds"), here = st.site?.where?.().text || "This page", src = sourceString();
    const names = Object.keys(cfg.feeds).sort((a, b) => a.localeCompare(b));
    sel.replaceChildren(new Option(here, ""), ...names.map((name) => new Option(name, name)));
    sel.value = selected || names.find((n) => cfg.feeds[n] === src) || "";
  }

  // src/plugins/sites/reddit/source/constants.ts
  var SORTS = ["hot", "new", "top", "rising", "controversial", "best"];

  // src/plugins/sites/reddit/source/currentSort.ts
  function currentSort() {
    const last = S.path.split("/").pop();
    return SORTS.includes(last) ? last : S.query.get("sort") || "";
  }

  // src/plugins/sites/reddit/source/defaultSort.ts
  function defaultSort() {
    const p = S.path.replace(/\/+$/, "");
    if (!p) return "best";
    if (p.endsWith("/search")) return "relevance";
    if (/^\/(u|user)\/[^/]+(\/(submitted|posts|overview))?$/.test(p)) return "new";
    return "hot";
  }

  // src/util/trail.ts
  var trail = /* @__PURE__ */ (() => {
    const KEY = "wg:trail";
    const read = () => {
      try {
        const t = JSON.parse(sessionStorage.getItem(KEY));
        if (t && Array.isArray(t.list) && t.list[t.i]) return t;
      } catch {
      }
      return { list: [], i: -1 };
    };
    const write = (t) => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify(t));
      } catch {
      }
    };
    const go = (t, i) => {
      t.i = i;
      t.arriving = true;
      write(t);
      tabPages.add(t.list[i].key);
      location.assign(t.list[i].href);
    };
    return {
      // Called when a gallery opens: a page that was not reached through the trail starts a new one.
      here() {
        const t = read(), k = pageKey();
        if (t.i >= 0 && (t.list[t.i].key === k || t.arriving)) {
          if (!t.arriving && t.list[t.i].key === k) return;
          t.list[t.i].key = k;
          t.arriving = false;
          write(t);
        } else {
          if (t.i >= 0 && t.list[t.i - 1]?.key === k) {
            write({ list: t.list, i: t.i - 1 });
            return;
          }
          if (t.i >= 0 && t.list[t.i + 1]?.key === k) {
            write({ list: t.list, i: t.i + 1 });
            return;
          }
          const list = t.i >= 0 ? t.list.slice(Math.max(0, t.i - 30), t.i + 1) : [];
          list.push({ key: k, href: location.href, text: "" });
          write({ list, i: list.length - 1 });
        }
      },
      to(href, text) {
        const t = read(), u = new URL(href, location.href);
        if (t.i < 0) {
          t.list = [{ key: pageKey(), href: location.href, text: "" }];
          t.i = 0;
        }
        t.list[t.i].text = st.site.where().text;
        t.list[t.i].href = location.href;
        t.list = t.list.slice(Math.max(0, t.i - 30), t.i + 1);
        t.list.push({ key: keyOf(u), href: u.href, text: text || "" });
        go(t, t.list.length - 1);
      },
      peek(d) {
        const t = read();
        return t.list[t.i]?.key === pageKey() && t.list[t.i + d] || null;
      },
      step(d) {
        const t = read();
        if (t.list[t.i]?.key !== pageKey() || !t.list[t.i + d]) return false;
        t.list[t.i].text = st.site.where().text;
        go(t, t.i + d);
        return true;
      }
    };
  })();

  // src/header/refreshHeader.ts
  function refreshHeader() {
    const here = st.site.where();
    $("#where").textContent = here.text;
    $("#where").title = here.title;
    renderFeeds();
    for (const [id, d, word] of [["#navBack", -1, "Back"], ["#navFwd", 1, "Forward"]]) {
      const e = trail.peek(d), b = $(id);
      b.hidden = !e;
      b.title = e ? `${word} to ${e.text || "the gallery page you came from"} (swipe in from the screen edge)` : "";
      b.setAttribute("aria-label", b.title);
    }
    const s = currentSort();
    const sort = $("#sort"), own = defaultSort();
    for (const o of sort.options) {
      if (!o.value) o.textContent = own;
      else o.hidden = o.disabled = o.value === own;
    }
    sort.value = SORTS.includes(s) && s !== "best" && s !== own ? s : "";
    $("#time").value = S.query.get("t") || "day";
    $("#time").hidden = !(s === "top" || s === "controversial");
  }

  // src/loading/updateCount.ts
  function updateCount() {
    $("#count").textContent = S.tiles.length ? `${S.tiles.length} posts, ${S.slides.length} items` + (S.dupes ? `, ${S.dupes} repost${S.dupes > 1 ? "s" : ""} hidden` : "") : "";
  }

  // src/loading/reset.ts
  function reset() {
    S.tiles.forEach((t) => t.el._stop?.());
    st.io.disconnect();
    st.lazy.disconnect();
    S.gen++;
    Object.assign(S, { after: null, loading: false, done: false, emptyStreak: 0, dupes: 0, all: [], tiles: [], slides: [] });
    S.seen.clear();
    S.media.clear();
    layoutCols();
    dom.scroller.scrollTop = 0;
    updateCount();
    refreshHeader();
    loadMore();
  }

  // src/plugins/sites/reddit/source/sourceFromLocation.ts
  function sourceFromLocation() {
    return { path: location.pathname.replace(/\/+$/, ""), query: new URLSearchParams(location.search) };
  }

  // src/plugins/sites/reddit/actions/toast.ts
  function toast(msg) {
    dom.toastEl.textContent = msg;
    dom.toastEl.classList.add("show");
    clearTimeout(st.toastTimer);
    st.toastTimer = setTimeout(() => dom.toastEl.classList.remove("show"), 2600);
  }

  // src/update/INFO.ts
  var INFO = typeof GM_info !== "undefined" ? GM_info : {};

  // src/update/metaKey.ts
  function metaKey(text, key) {
    return new RegExp(`^//\\s*@${key}\\s+(\\S+)`, "m").exec(text || "")?.[1];
  }

  // src/update/constants.ts
  var UPDATE_URL = metaKey(INFO.scriptMetaStr, "updateURL") || metaKey(INFO.scriptMetaStr, "downloadURL") || "";
  var CHECK_MS = 15 * 60 * 1e3;
  var VERSION = INFO.script?.version || "0";
  var ABOUT = `Web Gallery View ${VERSION}`;
  var HOME_URL = metaKey(INFO.scriptMetaStr, "homepageURL") || "";

  // src/update/newerThan.ts
  function newerThan(a, b) {
    const pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const x = pa[i] || 0, y = pb[i] || 0;
      if (x !== y) return x > y;
    }
    return false;
  }

  // src/update/offerUpdate.ts
  function offerUpdate(v) {
    const b = $("#update"), chip = $(".fab .fu");
    b.textContent = chip.textContent = `Update to ${v}`;
    b.hidden = chip.hidden = false;
    dom.fab.classList.add("new");
    dom.fab.title = `Open gallery (Alt+G). Version ${v} is available: point at the button and choose Update. Drag to move it.`;
    store.set("newVersion", v);
  }

  // src/update/checkUpdate.ts
  function checkUpdate(force = false) {
    const tell = (msg) => {
      if (force) toast(msg);
    };
    if (!UPDATE_URL || typeof GM_xmlhttpRequest !== "function") {
      tell("This copy cannot check for updates");
      return;
    }
    const now = Date.now();
    if (!force && now - store.get("lastCheck", 0) < CHECK_MS) return;
    store.set("lastCheck", now);
    tell("Checking for a newer version…");
    const failed = () => tell("Could not reach the update server");
    try {
      GM_xmlhttpRequest({
        method: "GET",
        url: UPDATE_URL + "?t=" + now,
        headers: { "Cache-Control": "no-cache" },
        timeout: 8e3,
        onload: (r) => {
          const v = metaKey(r.responseText, "version");
          if (!v) failed();
          else if (newerThan(v, VERSION)) {
            offerUpdate(v);
            tell(`Version ${v} is available: use the Update button`);
          } else tell(`You have the latest version (${VERSION})`);
        },
        onerror: failed,
        ontimeout: failed
      });
    } catch {
      failed();
    }
  }

  // src/gallery/openGallery.ts
  function openGallery(force = false) {
    trail.here();
    dom.app.classList.add("open");
    syncFab();
    checkUpdate();
    startScroll();
    document.documentElement.style.overflow = "hidden";
    coverPage(true);
    pushGuard();
    for (const ms of [1500, 4e3]) setTimeout(wake, ms);
    if (force || S.href !== pageKey()) {
      S.href = pageKey();
      const s = sourceFromLocation();
      S.path = s.path;
      S.query = s.query;
      reset();
      S.restore = tabFocus.get(pageKey());
      S.restoreTries = 0;
    } else {
      layoutCols();
      maybeFill(false);
    }
  }

  // src/gallery/toggle.ts
  function toggle() {
    if (dom.app.classList.contains("open")) return closeGallery();
    pageMem.add(memKey());
    openGallery();
  }

  // src/update/openUpdate.ts
  function openUpdate() {
    if (!st.updateAsked) {
      st.updateAsked = true;
      let away = false;
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) away = true;
        else if (away) location.reload();
      });
    }
    location.assign(UPDATE_URL);
  }

  // src/fab/initFab.ts
  function initFab() {
    placeFab();
    dom.fab.addEventListener("pointerdown", (e) => {
      st.fabDragged = false;
      if (e.button) return;
      st.fabDrag = { x: e.clientX, y: e.clientY, pos: null };
      try {
        dom.fab.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    dom.fab.addEventListener("pointermove", (e) => {
      if (!st.fabDrag) return;
      if (!st.fabDrag.pos && Math.hypot(e.clientX - st.fabDrag.x, e.clientY - st.fabDrag.y) < 8) return;
      const top = e.clientY - dom.fab.offsetHeight / 2;
      st.fabDrag.pos = { x: e.clientX / innerWidth, y: top < 24 ? 0 : top / innerHeight };
      dom.fab.classList.add("drag");
      placeFab(st.fabDrag.pos);
    });
    dom.fab.addEventListener("pointerup", fabDrop);
    dom.fab.addEventListener("pointercancel", fabDrop);
    dom.fab.onclick = (e) => {
      if (st.fabDragged) {
        st.fabDragged = false;
        return;
      }
      const chip = $(".fab .fu"), r = chip.getBoundingClientRect();
      const onChip = e.target === chip || r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (onChip && !chip.hidden) openUpdate();
      else toggle();
    };
  }

  // src/header/sound/noSound.ts
  function noSound() {
    const it = dom.lb.classList.contains("open") && S.slides[st.lbIdx]?.item;
    return !!it && it.type === "video" && it.sound === false;
  }

  // src/core/trusted.ts
  function trusted(html) {
    if (st.ttPolicy === void 0) {
      try {
        st.ttPolicy = window.trustedTypes?.createPolicy("web-gallery-view", { createHTML: (s) => s }) || null;
      } catch {
        st.ttPolicy = null;
      }
    }
    return st.ttPolicy ? st.ttPolicy.createHTML(html) : html;
  }

  // src/core/setHTML.ts
  function setHTML(n, html) {
    n.innerHTML = trusted(html);
  }

  // src/header/sound/SVG.ts
  function SVG(paths) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  }

  // src/header/sound/constants.ts
  var LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var SPEAKER = '<path d="M2.5 9h4l5.5-4.6v15.2L6.5 15h-4z"/>';
  var TB_ICON = {
    // A plain, large speaker (no ring): two waves when the sound is on (accent colour), an x
    // when muted (one colour), and the same greyed out (.none) when the media has no audio.
    sound: SVG(`${SPEAKER}<path d="M15.2 8.6a4.8 4.8 0 010 6.8M18 5.6a9 9 0 010 12.8" ${LINE}/>`),
    muted: SVG(`${SPEAKER}<path d="M15.5 9l6 6m0-6l-6 6" ${LINE}/>`),
    nosound: SVG(`${SPEAKER}<path d="M15.5 9l6 6m0-6l-6 6" ${LINE}/>`),
    fitScreen: SVG(`<rect x="3" y="5" width="18" height="14" rx="2" ${LINE}/><rect x="9" y="8" width="6" height="8" rx="1"/>`),
    fitWidth: SVG(`<rect x="3" y="5" width="18" height="14" rx="2" ${LINE}/><path d="M7 12h10M9 9.5 6.5 12 9 14.5M15 9.5l2.5 2.5-2.5 2.5" ${LINE}/>`),
    loop: SVG(`<path d="M4 12a6 6 0 016-6h7M20 12a6 6 0 01-6 6H7" ${LINE}/><path d="M15 3l3 3-3 3M9 21l-3-3 3-3" ${LINE}/>`)
  };
  var OPT_ICON = {
    // The Gallery mark's staggered blocks, in one colour and three columns.
    cols: SVG('<path d="M3 4h5v7H3zM3 12.5h5V20H3zM9.5 4h5v10h-5zM9.5 15.5h5V20h-5zM16 4h5v5h-5zM16 10.5h5V20h-5z"/>'),
    wide: SVG(`<rect x="2.5" y="6.5" width="19" height="11" rx="2" ${LINE}/><path d="M7 12h10M9.5 9.5 7 12l2.5 2.5M14.5 9.5 17 12l-2.5 2.5" ${LINE}/>`),
    nsfw: "<b>NSFW</b>",
    // a word: no icon says this better. Lit = shown unblurred
    prev: SVG(`<path d="M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.3l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1" ${LINE}/>`),
    autoall: SVG(`<rect x="3" y="4.5" width="18" height="15" rx="3" ${LINE}/><path d="M10 8.5v7l6-3.5z"/>`),
    gauto: SVG(`<rect x="7.5" y="7.5" width="13.5" height="12" rx="2" ${LINE}/><path d="M4 15.5V6.5a2 2 0 012-2h10.5" ${LINE}/><path d="M12.5 10.5v6l4.5-3z"/>`),
    // Drawn like gauto beside it: a frame, with the direction of travel inside.
    ascroll: SVG(`<rect x="4.5" y="3.5" width="15" height="17" rx="2" ${LINE}/><path d="M8.7 8.6l3.3 3.3 3.3-3.3M8.7 13l3.3 3.3 3.3-3.3" ${LINE}/>`),
    saveFeed: SVG(`<path d="M7 4h10v16l-5-3.5L7 20z" ${LINE}/><path d="M12 7.5v5M9.5 10h5" ${LINE}/>`),
    delFeed: SVG(`<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7" ${LINE}/>`),
    refresh: SVG(`<path d="M20 12a8 8 0 11-2.3-5.6" ${LINE}/><path d="M20 4.5v4.5h-4.5" ${LINE}/>`)
  };

  // src/header/sound/renderMute.ts
  function renderMute() {
    for (const id of ["#mute", "#tbMute"]) {
      const b = $(id);
      const none = id === "#tbMute" && noSound();
      setHTML(b, none ? TB_ICON.nosound : cfg.muted ? TB_ICON.muted : TB_ICON.sound);
      if (id === "#mute") b.title = cfg.muted ? "All videos are muted (click for sound)" : "Sound is on for all videos (click to mute)";
      else {
        b.title = none ? "This video has no sound" : "Volume: click for the slider, drag it down to 0 to mute (M mutes and unmutes)";
        dom.volPop.style.setProperty("--vol", (cfg.muted ? 0 : cfg.volume) * 100 + "%");
      }
      b.classList.toggle("on", !cfg.muted && !none);
      b.classList.toggle("none", none);
      b.setAttribute("aria-disabled", String(none));
      b.setAttribute("aria-pressed", String(!cfg.muted));
    }
  }

  // src/tiles/tileLoud.ts
  function tileLoud(tile) {
    return !cfg.muted && !!tile && (!!tile._hover || !!tile._held);
  }

  // src/video/gmGet.ts
  function gmGet(url, headers = {}) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest !== "function") {
        reject(new Error("GM_xmlhttpRequest unavailable"));
        return;
      }
      GM_xmlhttpRequest({
        method: "GET",
        url,
        headers,
        timeout: 1e4,
        onload: (r) => resolve({ status: r.status, text: r.responseText || "" }),
        onerror: () => reject(new Error("network error")),
        ontimeout: () => reject(new Error("timed out"))
      });
    });
  }

  // src/video/RG.ts
  var RG = { token: "", at: 0, clips: /* @__PURE__ */ new Map() };

  // src/video/redgifsToken.ts
  async function redgifsToken(fresh) {
    const saved = store.get("rgToken", null);
    if (!fresh && !RG.token && saved && Date.now() - saved.at < 20 * 36e5) Object.assign(RG, { token: saved.token, at: saved.at });
    if (!fresh && RG.token && Date.now() - RG.at < 20 * 36e5) return RG.token;
    const r = await gmGet("https://api.redgifs.com/v2/auth/temporary");
    const token = r.status === 200 ? JSON.parse(r.text).token : "";
    if (!token) throw new Error(`Redgifs refused a token (HTTP ${r.status})`);
    Object.assign(RG, { token, at: Date.now() });
    store.set("rgToken", { token, at: RG.at });
    return token;
  }

  // src/video/redgifsClip.ts
  function redgifsClip(id) {
    if (!RG.clips.has(id)) {
      const p = (async () => {
        for (const fresh of [false, true]) {
          const r = await gmGet(`https://api.redgifs.com/v2/gifs/${id}`, { Authorization: "Bearer " + await redgifsToken(fresh) });
          if (r.status === 401) continue;
          const g = r.status === 200 ? JSON.parse(r.text).gif : null;
          if (!g?.urls) throw new Error(`Redgifs returned HTTP ${r.status}`);
          return { hd: g.urls.hd || g.urls.sd, sd: g.urls.sd || g.urls.hd, sound: g.hasAudio !== false };
        }
        throw new Error("Redgifs refused the request");
      })();
      p.catch(() => RG.clips.delete(id));
      RG.clips.set(id, p);
    }
    return RG.clips.get(id);
  }

  // src/video/redgifsFile.ts
  function redgifsFile(url) {
    if (!st.rgFiles.has(url)) {
      const p = new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: "GET",
          url,
          responseType: "blob",
          timeout: 6e4,
          onload: (r) => r.status === 200 && r.response ? resolve(r.response) : reject(new Error(`HTTP ${r.status}`)),
          onerror: () => reject(new Error("network error")),
          ontimeout: () => reject(new Error("timed out"))
        });
      });
      p.catch(() => st.rgFiles.delete(url));
      st.rgFiles.set(url, p);
      while (st.rgFiles.size > 6) st.rgFiles.delete(st.rgFiles.keys().next().value);
    }
    return st.rgFiles.get(url);
  }

  // src/video/soundChanged.ts
  function soundChanged(item) {
    if (S.slides[st.lbIdx]?.item === item) renderMute();
  }

  // src/video/swapSrc.ts
  function swapSrc(v, url) {
    const t = v.currentTime, playing = !v.paused, before = v.src;
    v.src = url;
    v.addEventListener("error", () => {
      if (v.src === url) swapSrc(v, before);
    }, { once: true });
    v.addEventListener("loadedmetadata", () => {
      try {
        if (t) v.currentTime = t;
      } catch {
      }
    }, { once: true });
    if (playing) v.play().catch(() => {
    });
  }

  // src/video/upgradeRedgifs.ts
  function upgradeRedgifs(v) {
    const item = v._item;
    if (v._rg || !item.redgifs) return;
    v._rg = true;
    redgifsClip(item.redgifs).then(async (c) => {
      item.sound = c.sound;
      soundChanged(item);
      if (v._small && !c.sound) return;
      const url = v._small ? c.sd : c.hd;
      if (!url || !st.live.has(v)) return;
      const blob = await redgifsFile(url);
      if (!st.live.has(v)) return;
      v._blobUrl = URL.createObjectURL(blob);
      swapSrc(v, v._blobUrl);
    }).catch(() => {
      v._rg = false;
    });
  }

  // src/video/applyMute.ts
  function applyMute() {
    return st.live.forEach((v) => {
      v._refused = false;
      v.muted = v._small ? !tileLoud(v.closest(".tile")) : cfg.muted;
      v.volume = cfg.volume;
      if (!v.muted && v._item?.redgifs) upgradeRedgifs(v);
    });
  }

  // src/header/sound/toggleMute.ts
  function toggleMute() {
    cfg.muted = !cfg.muted;
    if (!cfg.muted && !cfg.volume) cfg.volume = 1;
    renderMute();
    applyMute();
  }

  // src/header/sound/lbMute.ts
  function lbMute() {
    if (noSound()) toast("This video has no sound");
    else toggleMute();
  }

  // src/lightbox/holdSize.ts
  function holdSize(m, item) {
    if (!(item.w > 0 && item.h > 0)) return;
    const cs = getComputedStyle(dom.stage);
    const w = dom.stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = dom.stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (cfg.fit !== "width" && w > 0 && h > 0) m.style.width = Math.round(item.w * Math.min(1, w / item.w, h / item.h)) + "px";
    m.style.aspectRatio = `${item.w} / ${item.h}`;
    if (item.thumb) m.style.background = `url("${item.thumb.replace(/["\\\n]/g, encodeURIComponent)}") center / contain no-repeat`;
    const done = () => {
      m.style.width = "";
      m.style.aspectRatio = "";
      m.style.background = "";
    };
    m.addEventListener(m.tagName === "VIDEO" ? "loadedmetadata" : "load", done, { once: true });
    m.addEventListener("error", done, { once: true });
  }

  // src/lightbox/placeVc.ts
  function placeVc() {
    st.seekW = 0;
    st.seekPx = -1;
  }

  // src/lightbox/placeNav.ts
  function placeNav() {
    placeVc();
  }

  // src/lightbox/renderNav.ts
  function renderNav() {
    const cur = S.slides[st.lbIdx];
    if (!cur) return;
    const many = cur.count > 1;
    dom.vc.classList.toggle("four", many);
    for (const [side, d, word] of [[".prev", -1, "Previous"], [".next", 1, "Next"]]) {
      const jump = $(side + ".jump"), step = $(side + ".step");
      const to = d < 0 ? cur.first - 1 : cur.first + cur.count;
      jump.classList.toggle("end", !S.slides[to]);
      jump.title = S.slides[to] ? `${word} post` : `No ${word.toLowerCase()} post`;
      step.hidden = !many;
      step.title = `${word} item in this post (${(cur.pos + d + cur.count) % cur.count + 1} / ${cur.count})`;
    }
    $("#vcInfo").textContent = cur.count > 1 ? `${cur.pos + 1} / ${cur.count}` : "";
  }

  // src/lightbox/slideOut.ts
  function slideOut(old, dir) {
    const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = old;
    old.remove();
    if (old.tagName === "VIDEO") old.pause();
    old.classList.remove("in-next", "in-prev");
    old.classList.add("ghost", dir > 0 ? "out-next" : "out-prev");
    Object.assign(old.style, { left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
    return () => {
      dom.stage.append(old);
      setTimeout(() => old.tagName === "VIDEO" ? killVideo(old) : old.remove(), 300);
    };
  }

  // src/lightbox/videobar/lbVideo.ts
  function lbVideo() {
    const m = media();
    return m && m.tagName === "VIDEO" ? m : null;
  }

  // src/lightbox/videobar/vcFresh.ts
  function vcFresh() {
    st.seekW = 0;
    st.seekPx = st.nowS = st.durS = -1;
    st.vcShown = null;
  }

  // src/lightbox/videobar/durOf.ts
  function durOf(v) {
    return Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
  }

  // src/lightbox/videobar/renderBuf.ts
  function renderBuf() {
    const v = lbVideo();
    if (!v) return;
    const d = durOf(v);
    let buf = 0;
    try {
      for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5) buf = Math.max(buf, v.buffered.end(i));
    } catch {
    }
    dom.vbuf.style.transform = `scaleX(${d ? Math.min(1, buf / d) : 0})`;
  }

  // src/lightbox/videobar/clock.ts
  function clock(t) {
    t = Math.max(0, Math.floor(t || 0));
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60);
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(t % 60).padStart(2, "0");
  }

  // src/lightbox/videobar/constants.ts
  var VC_ICON = {
    play: SVG('<path d="M7.5 4.5v15l12-7.5z"/>'),
    pause: SVG('<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/>'),
    full: SVG(`<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" ${LINE}/>`)
  };

  // src/lightbox/videobar/renderVc.ts
  function renderVc() {
    const v = lbVideo();
    if (!v) return;
    const d = durOf(v), paused = v.paused || v.ended;
    if (st.vcShown !== paused) {
      st.vcShown = paused;
      setHTML(dom.vcPlay, paused ? VC_ICON.play : VC_ICON.pause);
      dom.vcPlay.title = (paused ? "Play" : "Pause") + " (Space, or click the video)";
    }
    if (!st.seekW) st.seekW = dom.vseek.offsetWidth;
    const px = d ? Math.round(Math.min(1, v.currentTime / d) * st.seekW) : 0;
    if (px !== st.seekPx) {
      st.seekPx = px;
      dom.vpos.style.transform = `scaleX(${st.seekW ? px / st.seekW : 0})`;
      dom.vknob.style.transform = `translateX(${px}px)`;
    }
    const now = v.currentTime | 0, dur = d | 0;
    if (now !== st.nowS) {
      st.nowS = now;
      dom.vcNow.textContent = clock(now);
    }
    if (dur !== st.durS) {
      st.durS = dur;
      dom.vcDur.textContent = clock(dur);
    }
  }

  // src/lightbox/videobar/vcTick.ts
  function vcTick() {
    const v = lbVideo();
    renderVc();
    st.vcRaf = v && !v.paused && dom.lb.classList.contains("open") && !document.hidden ? requestAnimationFrame(vcTick) : 0;
  }

  // src/lightbox/videobar/vcLoop.ts
  function vcLoop() {
    cancelAnimationFrame(st.vcRaf);
    renderBuf();
    vcTick();
  }

  // src/video/redditGet.ts
  async function redditGet(url) {
    let res = null;
    if (!st.viaGM) {
      try {
        res = await fetch(url, { credentials: "same-origin", headers: { Accept: "application/json" } });
      } catch {
      }
      if (res && res.status !== 403) return res;
    }
    let r;
    try {
      r = await gmGet(url, { Accept: "application/json" });
    } catch (e) {
      if (res) return res;
      throw e;
    }
    if (r.status === 200) st.viaGM = true;
    return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => JSON.parse(r.text) };
  }

  // src/plugins/sites/reddit/actions/getModhash.ts
  async function getModhash() {
    if (st.modhash !== null) return st.modhash;
    try {
      const r = await redditGet(location.origin + "/api/me.json?raw_json=1");
      const j = await r.json();
      st.modhash = j?.data?.modhash || "";
    } catch {
      st.modhash = "";
    }
    return st.modhash;
  }

  // src/plugins/sites/reddit/actions/api.ts
  async function api(path, params) {
    const uh = await getModhash();
    const body = new URLSearchParams({ api_type: "json", ...params });
    if (uh) body.set("uh", uh);
    const res = await fetch(location.origin + path, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/x-www-form-urlencoded", ...uh ? { "X-Modhash": uh } : {} },
      body
    });
    if (res.status === 403) {
      st.modhash = null;
      throw new Error("Reddit refused that (403). Log in to Reddit in this tab and try again.");
    }
    if (res.status === 429) throw new Error("Reddit is rate limiting requests. Wait a moment.");
    if (!res.ok) throw new Error(`Reddit returned HTTP ${res.status}.`);
    let j = null;
    try {
      j = JSON.parse(await res.text());
    } catch {
    }
    const err = j?.json?.errors?.[0];
    if (err) throw new Error(err[1] || err[0]);
    return j;
  }

  // src/util/el.ts
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }

  // src/plugins/sites/reddit/actions/copyText.ts
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
    }
    const ta = el("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    dom.root.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    if (!ok) throw new Error("The browser would not copy the link.");
  }

  // src/plugins/sites/reddit/actions/openTab.ts
  function openTab(url) {
    return window.open(url, "_blank", "noopener");
  }

  // src/plugins/sites/reddit/actions/postUrl.ts
  function postUrl(post) {
    return location.origin + post.permalink;
  }

  // src/plugins/sites/reddit/actions/voteVal.ts
  function voteVal(l) {
    return l === true ? 1 : l === false ? -1 : 0;
  }

  // src/util/ago.ts
  function ago(sec) {
    const m = (Date.now() / 1e3 - sec) / 60;
    return m < 60 ? Math.max(1, m | 0) + "m" : m < 1440 ? (m / 60 | 0) + "h" : m < 43200 ? (m / 1440 | 0) + "d" : m < 525600 ? (m / 43200 | 0) + "mo" : (m / 525600 | 0) + "y";
  }

  // src/util/awardsEl.ts
  function awardsEl(d) {
    const list = (d.all_awardings || []).filter((a) => a.count > 0);
    const total = d.total_awards_received || list.reduce((s, a) => s + a.count, 0);
    if (!total) return null;
    const wrap = el("span", "awards");
    wrap.title = list.length ? list.map((a) => a.name + (a.count > 1 ? " ×" + a.count : "")).join(", ") : `${total} awards`;
    for (const a of list.slice(0, 5)) {
      const src = (a.resized_icons || []).find((r) => r.width >= 32)?.url || a.icon_url;
      if (!src) continue;
      const i = new Image();
      i.referrerPolicy = st.site.referrer;
      i.alt = a.name || "";
      i.loading = "lazy";
      i.src = src;
      wrap.append(i);
    }
    wrap.append(el("span", "", list.length ? String(total) : `🏆 ${total}`));
    return wrap;
  }

  // src/util/constants.ts
  var KEEP_TAGS = /^(A|P|BR|HR|EM|STRONG|B|I|DEL|S|SUP|SUB|CODE|PRE|BLOCKQUOTE|UL|OL|LI|H[1-6]|TABLE|THEAD|TBODY|TR|TH|TD)$/;
  var DROP_TAGS = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH|FORM|INPUT|BUTTON|SELECT|TEXTAREA)$/;

  // src/util/cleanHtml.ts
  function cleanHtml(html) {
    const doc = new DOMParser().parseFromString(html || "", "text/html");
    const out = document.createDocumentFragment();
    const copy = (from, to) => {
      for (const n of from.childNodes) {
        if (n.nodeType === 3) {
          to.append(n.textContent);
          continue;
        }
        if (n.nodeType !== 1 || DROP_TAGS.test(n.tagName)) continue;
        if (!KEEP_TAGS.test(n.tagName)) {
          copy(n, to);
          continue;
        }
        const e = document.createElement(n.tagName);
        if (n.tagName === "A") {
          try {
            const u = new URL(n.getAttribute("href") || "", location.origin);
            if (/^https?:$/.test(u.protocol)) Object.assign(e, { href: u.href, target: "_blank", rel: "noopener noreferrer" });
          } catch {
          }
        }
        copy(n, e);
        to.append(e);
      }
    };
    copy(doc.body, out);
    return out;
  }

  // src/plugins/sites/reddit/comments/renderComment.ts
  function renderComment(c, post) {
    const d = c.data;
    if (c.kind === "more") {
      if (!d.count) return null;
      const more = el("a", "cmore", `${d.count} more repl${d.count > 1 ? "ies" : "y"} on Reddit`);
      more.href = location.origin + post.permalink + (d.parent_id?.startsWith("t1_") ? d.parent_id.slice(3) + "/" : "");
      more.target = "_blank";
      more.rel = "noopener noreferrer";
      return more;
    }
    const n = el("div", "cm");
    const head = el("div", "chd");
    const who = el("a", "cau" + (d.is_submitter ? " op" : ""), d.author);
    who.href = `${location.origin}/user/${d.author}`;
    who.target = "_blank";
    who.rel = "noopener noreferrer";
    head.append(who, el("span", "", d.score_hidden ? "score hidden" : plural(d.score, "point")), el("span", "", ago(d.created_utc)));
    if (d.stickied) head.append(el("span", "pin", "pinned"));
    const aw = awardsEl(d);
    if (aw) head.append(aw);
    head.title = "Collapse or expand";
    head.addEventListener("click", (e) => {
      if (!e.target.closest("a")) n.classList.toggle("folded");
    });
    const body = el("div", "cbd");
    body.append(cleanHtml(d.body_html));
    n.append(head, body);
    const kids = d.replies?.data?.children || [];
    if (kids.length) {
      const k = el("div", "ckids");
      for (const r of kids) {
        const x = renderComment(r, post);
        if (x) k.append(x);
      }
      n.append(k);
    }
    return n;
  }

  // src/plugins/sites/reddit/comments/loadComments.ts
  async function loadComments(post) {
    st.cmtPost = post;
    const sort = cfg.cmtSort;
    $("#cmTitle").textContent = plural(post.num_comments, "comment");
    $("#cmOpen").href = location.origin + post.permalink;
    $("#cmSort").value = sort;
    dom.cmtList.scrollTop = 0;
    syncActions(post);
    const key = post.name + " " + sort;
    if (st.cmtCache.has(key)) {
      dom.cmtList.replaceChildren(st.cmtCache.get(key));
      return;
    }
    dom.cmtList.replaceChildren(el("div", "cnote", "Loading comments…"));
    try {
      const res = await redditGet(`${location.origin}${post.permalink.replace(/\/?$/, "/")}.json?raw_json=1&limit=200&depth=8&sort=${sort}`);
      if (!res.ok) throw new Error(res.status === 429 ? "Reddit is rate limiting requests. Wait a moment." : `Reddit returned HTTP ${res.status}.`);
      const json = await res.json();
      if (st.cmtPost !== post || cfg.cmtSort !== sort) return;
      const wrap = el("div");
      for (const c of json?.[1]?.data?.children || []) {
        const x = renderComment(c, post);
        if (x) wrap.append(x);
      }
      if (!wrap.childNodes.length) wrap.append(el("div", "cnote", "No comments yet."));
      st.cmtCache.set(key, wrap);
      dom.cmtList.replaceChildren(wrap);
    } catch (e) {
      if (st.cmtPost !== post) return;
      const err = el("div", "cnote err", (e.message || String(e)) + " Click to retry.");
      err.onclick = () => loadComments(post);
      dom.cmtList.replaceChildren(err);
    }
  }

  // src/plugins/sites/reddit/comments/openComments.ts
  function openComments(post) {
    dom.cmtBox.hidden = false;
    dom.lb.classList.add("cmt");
    loadComments(post);
  }

  // src/plugins/sites/reddit/comments/toggleComments.ts
  function toggleComments(post) {
    if (!dom.cmtBox.hidden) closeComments();
    else openComments(post);
  }

  // src/plugins/sites/reddit/report/openReport.ts
  function openReport(post) {
    st.reportPost = post;
    $("#reportText").value = "";
    dom.reportBox.hidden = false;
  }

  // src/plugins/sites/reddit/actions/doAction.ts
  async function doAction(key, post) {
    switch (key) {
      case "upvote":
      case "downvote": {
        const want = key === "upvote";
        const dir = post.likes === want ? 0 : want ? 1 : -1;
        const before = voteVal(post.likes);
        await api("/api/vote", { id: post.name, dir: String(dir), rank: "2" });
        post.likes = dir === 0 ? null : want;
        post.score = (post.score || 0) + voteVal(post.likes) - before;
        break;
      }
      case "save":
        await api(post.saved ? "/api/unsave" : "/api/save", { id: post.name });
        post.saved = !post.saved;
        toast(post.saved ? "Saved" : "Removed from saved");
        break;
      case "hide":
        await api(post.hidden ? "/api/unhide" : "/api/hide", { id: post.name });
        post.hidden = !post.hidden;
        toast(post.hidden ? "Hidden on Reddit, still shown here" : "Unhidden");
        break;
      case "follow":
        await api("/api/follow_post", { fullname: post.name, follow: String(!post._followed) });
        post._followed = !post._followed;
        toast(post._followed ? "Following this post" : "Stopped following");
        break;
      case "comment":
        toggleComments(post);
        break;
      case "share":
        await copyText(postUrl(post));
        toast("Link copied");
        break;
      case "repost":
        openTab(`${location.origin}/submit?crosspost_fullname=${encodeURIComponent(post.name)}`);
        break;
      case "report":
        openReport(post);
        break;
    }
  }

  // src/plugins/sites/reddit/actions/runAction.ts
  async function runAction(a, post, btn) {
    if (btn.classList.contains("busy")) return;
    btn.classList.add("busy");
    try {
      await doAction(a.key, post);
    } catch (e) {
      toast(e.message || String(e));
    } finally {
      btn.classList.remove("busy");
      syncActions(post);
    }
  }

  // src/plugins/sites/reddit/actions/renderActions.ts
  function renderActions() {
    dom.actsEl.replaceChildren();
    dom.menuEl.replaceChildren();
    const s = S.slides[st.lbIdx];
    dom.postbar.hidden = false;
    if (!s) return;
    let votes = null;
    for (const a of ACTIONS) {
      const b = el("button", "pa" + (a.cls ? " " + a.cls : ""));
      b.dataset.k = a.key;
      setHTML(b, `<svg viewBox="0 0 24 24" aria-hidden="true">${a.icon}</svg>`);
      b.append(el("span", "t", a.label));
      b.onclick = () => runAction(a, S.slides[st.lbIdx]?.post || s.post, b);
      if (a.key === "upvote" || a.key === "downvote") {
        if (!votes) {
          votes = el("span", "votes");
          dom.actsEl.append(votes);
        }
        votes.append(b);
        if (a.key === "upvote") {
          st.scoreEl = el("span", "score");
          votes.append(st.scoreEl);
        }
        continue;
      }
      (a.menu ? dom.menuEl : dom.actsEl).append(b);
    }
    syncActions(s.post);
  }

  // src/util/leaveTo.ts
  function leaveTo(href, text) {
    return trail.to(href, text);
  }

  // src/util/feedSpan.ts
  function feedSpan(text, src, inTile = false) {
    const href = location.origin + "/" + src + "/";
    const n = el(inTile ? "span" : "a", "go", text);
    if (!inTile) n.href = href;
    n.title = "Go to " + text;
    n.setAttribute("role", "link");
    n.addEventListener("click", (e) => {
      if (e.button) return;
      const newTab = e.ctrlKey || e.metaKey || e.shiftKey;
      e.preventDefault();
      e.stopPropagation();
      if (newTab) {
        try {
          window.open(href + HANDOFF, "_blank", "noopener");
        } catch {
        }
      } else leaveTo(href, text);
    });
    return n;
  }

  // src/video/constants.ts
  var AUDIO_NAMES = ["DASH_AUDIO_128.mp4", "DASH_AUDIO_64.mp4", "DASH_audio.mp4", "CMAF_AUDIO_128.mp4", "CMAF_AUDIO_64.mp4"];

  // src/video/mpdAudio.ts
  function mpdAudio(xml, base) {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.querySelector("parsererror") || !doc.querySelector("MPD")) return null;
    const reps = [...doc.querySelectorAll("AdaptationSet")].filter((s) => /audio/i.test(s.getAttribute("contentType") || s.getAttribute("mimeType") || s.querySelector("Representation")?.getAttribute("mimeType") || "")).flatMap((s) => [...s.querySelectorAll("Representation")]).sort((x, y) => (+y.getAttribute("bandwidth") || 0) - (+x.getAttribute("bandwidth") || 0));
    return reps.map((r) => r.querySelector("BaseURL")?.textContent.trim()).filter(Boolean).map((u) => new URL(u, base + "/").href);
  }

  // src/video/audioUrls.ts
  function audioUrls(item) {
    item._audioP || (item._audioP = (async () => {
      const guesses = AUDIO_NAMES.map((f) => item.audio + "/" + f);
      if (item.dash) {
        try {
          const r = await gmGet(item.dash);
          const found = r.status === 200 ? mpdAudio(r.text, item.audio) : null;
          if (found) return [...found, ...guesses.filter((g) => !found.includes(g))].slice(0, found.length ? 8 : 0);
        } catch {
        }
      }
      return guesses;
    })());
    return item._audioP;
  }

  // src/video/watchSound.ts
  function watchSound(v, item) {
    const check = () => {
      if (item.sound !== void 0 || !st.live.has(v)) return true;
      let s;
      if (typeof v.mozHasAudio === "boolean") s = v.mozHasAudio;
      else if (v.audioTracks && "length" in v.audioTracks) s = v.audioTracks.length > 0;
      else if (typeof v.webkitAudioDecodedByteCount === "number" && v.currentTime > 1) s = v.webkitAudioDecodedByteCount > 0;
      if (s === void 0) return false;
      item.sound = s;
      soundChanged(item);
      return true;
    };
    const on = () => {
      if (check()) {
        v.removeEventListener("loadeddata", on);
        v.removeEventListener("timeupdate", on);
      }
    };
    v.addEventListener("loadeddata", on);
    v.addEventListener("timeupdate", on);
  }

  // src/video/makeVideo.ts
  function makeVideo(item, { small = false } = {}) {
    const v = document.createElement("video");
    const src = small && item.tile || item.src;
    Object.assign(v, { src, loop: true, playsInline: true, autoplay: true, muted: cfg.muted, volume: cfg.volume });
    v._item = item;
    v._small = small;
    if (src !== item.src) v.addEventListener("error", () => {
      v.src = item.src;
      v.play().catch(() => {
      });
    }, { once: true });
    if (item.redgifs && (!small || !cfg.muted)) upgradeRedgifs(v);
    else if (item.sound === void 0 && !item.audio && !item.redgifs && src === item.src) watchSound(v, item);
    if (item.audio) {
      const a = new Audio();
      a.loop = true;
      a.preload = "none";
      let list = null, n = 0, started = false;
      const next = () => {
        if (n >= list.length) {
          a.removeAttribute("src");
          item.sound = false;
          soundChanged(item);
          return;
        }
        a.src = list[n++];
        if (!v.paused && !v.muted) a.play().catch(() => {
        });
      };
      a.addEventListener("error", () => {
        if (list && a.getAttribute("src")) next();
      });
      a.addEventListener("loadedmetadata", () => {
        item._audioP = Promise.resolve([a.src]);
        if (item.sound !== true) {
          item.sound = true;
          soundChanged(item);
        }
      });
      const refresh = () => {
        a.muted = v.muted;
        a.volume = v.volume;
        a.loop = v.loop;
        a.playbackRate = v.playbackRate;
        if (v.paused || v.muted || v.readyState < 2) {
          a.pause();
          return;
        }
        if (!started) {
          started = true;
          audioUrls(item).then((l) => {
            if (st.live.has(v)) {
              list = l;
              next();
            }
          });
          return;
        }
        if (!list || !a.getAttribute("src")) return;
        if (Math.abs(a.currentTime - v.currentTime) > 0.3) {
          try {
            a.currentTime = v.currentTime;
          } catch {
          }
        }
        a.play().catch(() => {
        });
      };
      ["play", "pause", "playing", "waiting", "seeked", "volumechange", "ratechange", "timeupdate"].forEach((ev) => v.addEventListener(ev, refresh));
      v._audio = a;
    }
    st.live.add(v);
    return v;
  }

  // src/video/startVideo.ts
  function startVideo(v) {
    v.play().catch((e) => {
      if (!st.live.has(v) || e && e.name !== "NotAllowedError") return;
      v._refused = true;
      v.muted = true;
      v.play().catch(() => {
      });
    });
  }

  // src/lightbox/showSlide.ts
  function showSlide(i, slide = 0) {
    if (i < 0 || i >= S.slides.length) return;
    const changedPost = S.slides[st.lbIdx]?.post !== S.slides[i].post;
    st.lbIdx = i;
    const { post, item, pos, count } = S.slides[i];
    if (changedPost) {
      hidePanels();
      if (!dom.cmtBox.hidden) loadComments(post);
    }
    tabFocus.set(pageKey(), { id: post.name, pos });
    if (slide && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) slide = 0;
    const old = slide && media();
    const ghost = old ? slideOut(old, slide) : null;
    clearStage();
    let m;
    if (item.type === "video") {
      m = makeVideo(item);
      for (const ev of ["play", "playing", "pause", "ended", "seeked", "timeupdate", "durationchange", "loadedmetadata", "progress"]) m.addEventListener(ev, vcLoop);
      m.addEventListener("waiting", () => {
        if (m === lbVideo()) dom.vc.classList.add("wait");
      });
      for (const ev of ["playing", "canplay", "seeked", "error"]) m.addEventListener(ev, () => {
        if (m === lbVideo()) dom.vc.classList.remove("wait");
      });
      m.loop = cfg.loop;
      m.defaultPlaybackRate = m.playbackRate = cfg.speed;
    } else {
      m = new Image();
      m.referrerPolicy = st.site.referrer;
      m.alt = post.title;
      if (item.thumb && item.thumb !== item.src) m.addEventListener("error", () => {
        m.src = item.thumb;
      }, { once: true });
      m.src = item.src;
    }
    dom.stage.append(m);
    st.navWatch.observe(m);
    dom.stage.scrollTop = 0;
    dom.stage.scrollLeft = 0;
    if (slide) {
      ghost?.();
      m.classList.add(slide > 0 ? "in-next" : "in-prev");
      dom.stage.classList.add("sliding");
      m.addEventListener("animationend", () => {
        m.classList.remove("in-next", "in-prev");
        dom.stage.classList.remove("sliding");
      }, { once: true });
    }
    dom.vc.classList.remove("wait");
    vcFresh();
    if (item.type === "video") {
      startVideo(m);
      vcLoop();
    }
    st.site.full?.(item)?.then((changed) => {
      if (changed && S.slides[st.lbIdx]?.item === item) showSlide(st.lbIdx);
    });
    dom.lb.querySelectorAll(".vo").forEach((n) => {
      n.hidden = item.type !== "video";
    });
    dom.lb.classList.toggle("vid", item.type === "video");
    renderMute();
    if (noSound()) showVol(false);
    renderNav();
    placeNav();
    const amb = item.type === "image" ? item.thumb || item.src : item.thumb;
    dom.lb.style.setProperty("--amb", amb ? `url("${amb.replace(/["\\\n]/g, encodeURIComponent)}")` : "none");
    dom.cap.replaceChildren();
    const title = el("a", "", post.title);
    title.href = st.site.postHref(post);
    title.target = "_blank";
    title.rel = "noopener noreferrer";
    const row = el("div", "row");
    if (count > 1) row.append(el("span", "", `${pos + 1} of ${count}`));
    if (post.subreddit) row.append(
      feedSpan("r/" + post.subreddit, "r/" + post.subreddit),
      feedSpan("u/" + post.author, "user/" + post.author)
    );
    if (post.created_utc) row.append(el("span", "", ago(post.created_utc) + " ago"));
    const aw = awardsEl(post);
    if (aw) row.append(aw);
    if (item.external) {
      const ext = el("a", "", "Open linked page");
      ext.href = post.url_overridden_by_dest || post.url;
      ext.target = "_blank";
      ext.rel = "noopener noreferrer";
      row.append(ext);
    }
    dom.cap.append(title, row);
    renderActions();
    holdSize(m, item);
    for (const j of [i + 1, i - 1]) {
      const sl = S.slides[j];
      if (sl && sl.item.type === "image") {
        const p = new Image();
        p.referrerPolicy = st.site.referrer;
        p.src = sl.item.src;
      }
    }
    if (i >= S.slides.length - 8) loadMore();
  }

  // src/lightbox/toolbar/applyFit.ts
  function applyFit() {
    dom.stage.className = "stage fit-" + cfg.fit;
    dom.stage.scrollTop = 0;
    dom.stage.scrollLeft = 0;
    resetZoom();
    placeNav();
  }

  // src/lightbox/toolbar/renderToolbar.ts
  function renderToolbar() {
    const wide = cfg.fit === "width";
    setHTML($("#tbFit"), wide ? TB_ICON.fitWidth : TB_ICON.fitScreen);
    $("#tbFit").title = wide ? "Fits the width, tall media scrolls (click or Z: fit the screen)" : "Fits the screen (click or Z: fit the width)";
    $("#tbFit").classList.toggle("on", wide);
    $("#tbSpeed").value = String(cfg.speed);
    setHTML($("#tbLoop"), TB_ICON.loop);
    $("#tbLoop").title = cfg.loop ? "Looping (click to play once)" : "Plays once (click to loop)";
    $("#tbLoop").classList.toggle("on", cfg.loop);
    $("#tbCaption").classList.toggle("on", cfg.caption);
    dom.cap.hidden = !cfg.caption;
    renderMute();
  }

  // src/lightbox/toolbar/toggleFit.ts
  function toggleFit() {
    cfg.fit = cfg.fit === "width" ? "contain" : "width";
    store.set("fit", cfg.fit);
    renderToolbar();
    applyFit();
  }

  // src/lightbox/toolbar/reqFs.ts
  function reqFs() {
    return (dom.lb.requestFullscreen || dom.lb.webkitRequestFullscreen)?.call(dom.lb);
  }

  // src/lightbox/toolbar/toggleFullscreen.ts
  function toggleFullscreen() {
    st.fsByUs = inFs();
    try {
      (inFs() ? exitFs() : reqFs())?.catch?.(() => {
      });
    } catch {
    }
  }

  // src/lightbox/toolbar/wake.ts
  function wake2() {
    dom.lb.classList.remove("idle");
    clearTimeout(st.idleTimer);
    if (!inFs() || !dom.lb.classList.contains("open")) return;
    st.idleTimer = setTimeout(() => {
      if (dom.tb.matches(":hover") || dom.vc.matches(":hover") || !dom.reportBox.hidden) return;
      dom.lb.classList.add("idle");
    }, 2500);
  }

  // src/lightbox/videobar/togglePlay.ts
  function togglePlay() {
    const v = lbVideo();
    if (!v) return;
    if (v.paused || v.ended) startVideo(v);
    else v.pause();
  }

  // src/gallery/initKeys.ts
  function initKeys() {
    document.addEventListener("keydown", (e) => {
      if (e.altKey && e.code === "KeyG") {
        e.preventDefault();
        toggle();
        return;
      }
      if (!dom.app.classList.contains("open")) return;
      const t = e.composedPath()[0];
      const typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      if (typing) {
        if (e.key === "Escape") {
          t.blur();
          hidePanels();
        }
        return;
      }
      const lbOpen = dom.lb.classList.contains("open");
      if (lbOpen) wake2();
      const panelOpen = !dom.reportBox.hidden;
      let handled = true;
      if (e.key === "Escape") {
        if (panelOpen) hidePanels();
        else if (lbOpen && !dom.cmtBox.hidden) closeComments();
        else if (lbOpen) closeLb();
        else closeGallery();
      } else if (st.site.key(e, lbOpen)) {
      } else if (lbOpen && e.key === "ArrowRight") showSlide(st.lbIdx + 1);
      else if (lbOpen && e.key === "ArrowLeft") showSlide(st.lbIdx - 1);
      else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "f" || e.key === "F")) toggleFullscreen();
      else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "m" || e.key === "M")) lbMute();
      else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === " " && lbVideo()) togglePlay();
      else if (lbOpen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "z" || e.key === "Z")) toggleFit();
      else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  // src/gallery/wantGallery.ts
  function wantGallery() {
    return tabPages.has(pageKey()) || pageMem.has(memKey());
  }

  // src/gallery/navCheck.ts
  function navCheck() {
    if (location.href === st.lastHref) return;
    st.lastHref = location.href;
    const key = pageKey();
    const keyChanged = key !== st.lastKey;
    st.lastKey = key;
    const isOpen = dom.app.classList.contains("open");
    if (wantGallery()) {
      if (!isOpen || keyChanged) openGallery(true);
    } else if (isOpen && keyChanged) hideGallery();
    st.site.button(true, true);
  }

  // src/gallery/navWatchStart.ts
  function navWatchStart() {
    if (st.navTimer || document.hidden) return;
    navCheck();
    st.navTimer = setInterval(navCheck, 600);
  }

  // src/grid/initGridEvents.ts
  function initGridEvents() {
    dom.statusEl.onclick = () => {
      if (S.loading || S.done) return;
      S.emptyStreak = 0;
      dom.statusEl.classList.remove("err");
      loadMore();
    };
    dom.scroller.addEventListener("scroll", () => {
      if (st.fillQueued) return;
      st.fillQueued = true;
      requestAnimationFrame(() => {
        st.fillQueued = false;
        maybeFill(false);
      });
    }, { passive: true });
    const watch = new ResizeObserver(() => {
      const w = dom.grid.clientWidth;
      if (!w || w === st.lastGridW && colCount() === st.colN) return;
      st.lastGridW = w;
      clearTimeout(st.resizeTimer);
      st.resizeTimer = setTimeout(() => {
        if (dom.app.classList.contains("open")) layoutCols();
      }, 120);
    });
    watch.observe(dom.grid);
    watch.observe(dom.scroller);
  }

  // src/header/autoscroll/constants.ts
  var SPEEDS_PX = [25, 60, 120, 240];

  // src/header/autoscroll/holdOff.ts
  function holdOff() {
    st.scrollHold = false;
    st.scrollLast = 0;
  }

  // src/header/autoscroll/holdOn.ts
  function holdOn() {
    st.scrollHold = true;
  }

  // src/header/autoscroll/initAutoscroll.ts
  function initAutoscroll() {
    if (!SPEEDS_PX.includes(cfg.scrollSpeed)) cfg.scrollSpeed = 60;
    dom.app.addEventListener("pointerdown", holdOn);
    dom.app.addEventListener("touchstart", holdOn, { passive: true });
    for (const ev of ["pointerup", "pointercancel", "touchend", "touchcancel", "blur"]) {
      window.addEventListener(ev, holdOff);
    }
    $("#ascroll").checked = cfg.autoScroll;
    $("#aspeed").value = String(cfg.scrollSpeed);
    $("#ascroll").onchange = (e) => {
      cfg.autoScroll = e.target.checked;
      store.set("autoScroll", cfg.autoScroll);
      startScroll();
    };
    $("#aspeed").onchange = (e) => {
      cfg.scrollSpeed = +e.target.value;
      store.set("scrollSpeed", cfg.scrollSpeed);
      e.target.blur();
    };
  }

  // src/header/refreshFeed.ts
  function refreshFeed(e) {
    if (e && e.shiftKey) {
      closeLb();
      reset();
      return;
    }
    location.reload();
  }

  // src/header/initHeaderButtons.ts
  function initHeaderButtons() {
    $("#refresh").onclick = refreshFeed;
    $("#lbRefresh").onclick = refreshFeed;
    $("#close").onclick = () => closeGallery();
  }

  // src/loading/matchesFilter.ts
  function matchesFilter(it) {
    switch (cfg.filter) {
      case "videos":
        return it.type === "video" && !it.animated;
      case "animated":
        return !!it.animated && !it.gif;
      case "gifs":
        return !!it.animated && !!it.gif;
      case "pictures":
        return it.type === "image" && !it.animated;
      default:
        return true;
    }
  }

  // src/loading/setStatus.ts
  function setStatus(msg, err = false) {
    dom.statusEl.textContent = msg;
    dom.statusEl.classList.toggle("err", !!err);
  }

  // src/loading/refreshStatus.ts
  function refreshStatus() {
    if (S.done) {
      setStatus(S.slides.length ? "End of feed" : S.all.length && cfg.filter !== "all" ? "Nothing in this feed matches the filter." : "No images or videos found in this feed.");
    } else {
      setStatus(S.emptyStreak >= 5 ? "No matching media in the last few pages. Scroll or click here to keep looking." : "");
    }
  }

  // src/tiles/holdTile.ts
  function holdTile(t) {
    if (st.heldTile && st.heldTile !== t) st.heldTile._held = false;
    st.heldTile = t;
    if (t) t._held = true;
    if (!cfg.muted) applyMute();
  }

  // src/lightbox/openLb.ts
  function openLb(i) {
    if (S.slides[i]?.tile !== st.heldTile) holdTile(null);
    dom.lb.classList.add("open");
    if (!cfg.muted) {
      cfg.muted = true;
      renderMute();
      applyMute();
    }
    for (const t of S.tiles) t.el._stop?.();
    showSlide(i);
  }

  // src/tiles/active.ts
  function active() {
    return dom.app.classList.contains("open") && !dom.lb.classList.contains("open") && !document.hidden;
  }

  // src/tiles/buildTile.ts
  function buildTile(post, items, first) {
    const n = items.length;
    const it = items[0];
    const a = el("a", "tile" + (post.over_18 ? " nsfw" : ""));
    const href = st.site.postHref(post);
    a.tabIndex = 0;
    a.setAttribute("role", "link");
    a.addEventListener("pointerdown", (e) => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) a.href = href;
      else a.removeAttribute("href");
    });
    a.addEventListener("contextmenu", () => {
      a.href = href;
    });
    a.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target === a) {
        e.preventDefault();
        a.click();
      }
    });
    let base;
    if (it.thumb || it.type === "image" || n > 1) {
      base = new Image();
      base.decoding = "async";
      base.referrerPolicy = st.site.referrer;
      base.alt = "";
      a._load = () => {
        if (!base.getAttribute("src")) base.src = it.thumb || it.src;
      };
    } else {
      base = document.createElement("video");
      base.muted = true;
      base.preload = "metadata";
      a._load = () => {
        if (!base.getAttribute("src")) base.src = it.src + "#t=0.1";
      };
    }
    a.append(base);
    const badge = el("span", "badge");
    if (n > 1) badge.textContent = `1 / ${n}`;
    else if (it.type === "video") badge.textContent = "Video";
    else if (it.external) badge.textContent = "Link";
    if (badge.textContent) a.append(badge);
    const meta = el("div", "meta");
    meta.append(el("b", "", post.title));
    if (post.subreddit) meta.append(
      feedSpan("r/" + post.subreddit, "r/" + post.subreddit, true),
      feedSpan("u/" + post.author, "user/" + post.author, true)
    );
    const aw = awardsEl(post);
    if (aw) meta.append(aw);
    a.append(meta);
    let gi = 0;
    if (n > 1) {
      a._gallery = true;
      const show = (i) => {
        gi = (i % n + n) % n;
        const cur = items[gi];
        base.src = cur.thumb || cur.src;
        badge.textContent = `${gi + 1} / ${n}`;
        const nx = items[(gi + 1) % n];
        const pre = new Image();
        pre.referrerPolicy = st.site.referrer;
        pre.src = nx.thumb || nx.src;
      };
      a._show = show;
      a._step = (d) => show(gi + d);
      for (const [cls, d, text] of [["tprev", -1, "Previous image"], ["tnext", 1, "Next image"]]) {
        const b = el("span", "tnav " + cls);
        setHTML(b, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>');
        b.setAttribute("role", "button");
        b.setAttribute("aria-label", text);
        b.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          holdTile(a);
          a._step(d);
        });
        a.append(b);
      }
    }
    if (n === 1 && it.type === "video") {
      a._vid = true;
      let v = null;
      const seek = el("span", "seek"), bar = el("i");
      seek.append(bar);
      a.append(seek);
      let drawing = false, dragging = false;
      const draw = () => {
        if (!v || !a._hover) {
          drawing = false;
          return;
        }
        if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
        requestAnimationFrame(draw);
      };
      a._track = () => {
        if (!drawing) {
          drawing = true;
          requestAnimationFrame(draw);
        }
      };
      const seekTo = (e) => {
        if (!v?.duration) return;
        const r = seek.getBoundingClientRect();
        v.currentTime = clamp((e.clientX - r.left) / r.width, 0, 0.999) * v.duration;
        bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
      };
      seek.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        try {
          seek.setPointerCapture(e.pointerId);
        } catch {
        }
        seekTo(e);
      });
      seek.addEventListener("pointermove", (e) => {
        if (dragging) seekTo(e);
      });
      for (const ev of ["pointerup", "pointercancel"]) seek.addEventListener(ev, () => {
        dragging = false;
      });
      seek.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
      a.addEventListener("dragstart", (e) => {
        if (dragging) e.preventDefault();
      });
      a._play = () => {
        if (!active()) return;
        if (v) {
          if (v.paused) startVideo(v);
          return;
        }
        v = makeVideo(it, { small: true });
        v.muted = !tileLoud(a);
        v.addEventListener("loadedmetadata", () => a.classList.add("seekable"));
        base.after(v);
        startVideo(v);
        a._track();
      };
      a._stop = () => {
        if (!v) return;
        killVideo(v);
        v = null;
        dragging = false;
        a.classList.remove("seekable");
        bar.style.transform = "";
      };
    }
    a.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      if (st.heldTile !== a) holdTile(null);
      a._hover = true;
      if (a._vid) {
        a._play();
        a._track();
      }
      if (!cfg.muted) applyMute();
    });
    a.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      a._hover = false;
      if (a._vid && !canAutoplay(a)) a._stop();
      if (!cfg.muted) applyMute();
    });
    a.addEventListener("click", (e) => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      openLb(first + gi);
    });
    return a;
  }

  // src/tiles/addPost.ts
  function addPost(post, items) {
    const first = S.slides.length;
    const aspect = (items[0].w || 1) / (items[0].h || 1);
    const ratio = clamp(1 / aspect, 0.3, 2.2);
    const span2 = aspect >= 1.7 ? 3 : aspect >= 1.2 ? 2 : 1;
    const tile = buildTile(post, items, first);
    items.forEach((item, pos) => S.slides.push({ post, item, pos, count: items.length, tile, first }));
    const rec = { el: tile, ratio, span: span2 };
    if (!items[0].w || !items[0].h) {
      tile.querySelector("img")?.addEventListener("load", (e) => {
        const { naturalWidth: w, naturalHeight: h } = e.target;
        if (!w || !h) return;
        rec.ratio = clamp(h / w, 0.3, 2.2);
        rec.span = w / h >= 1.7 ? 3 : w / h >= 1.2 ? 2 : 1;
        clearTimeout(st.reflow);
        st.reflow = setTimeout(layoutCols, 150);
      }, { once: true });
    }
    S.tiles.push(rec);
    place(rec);
    if (st.lbIdx === first - 1) renderNav();
    st.lazy.observe(tile);
    if (tile._vid || tile._gallery) st.io.observe(tile);
  }

  // src/loading/rebuild.ts
  function rebuild() {
    S.restore = null;
    S.tiles.forEach((t) => t.el._stop?.());
    st.io.disconnect();
    st.lazy.disconnect();
    Object.assign(S, { tiles: [], slides: [], emptyStreak: 0 });
    layoutCols();
    dom.scroller.scrollTop = 0;
    for (const r of S.all) {
      const shown = r.items.filter(matchesFilter);
      if (shown.length) addPost(r.post, shown);
    }
    updateCount();
    if (!S.loading) refreshStatus();
    maybeFill(true);
  }

  // src/plugins/sites/reddit/source/isListingPath.ts
  function isListingPath(p) {
    return /^(\/r\/[^/]+|\/user\/[^/]+\/m\/[^/]+)?(\/(hot|new|top|rising|controversial|best))?$/i.test(p);
  }

  // src/plugins/sites/reddit/source/applySort.ts
  function applySort(sort, time) {
    S.restore = null;
    const parts = S.path.split("/");
    if (SORTS.includes(parts[parts.length - 1])) {
      parts.pop();
      S.path = parts.join("/");
    }
    S.query.delete("sort");
    S.query.delete("t");
    if (sort) {
      if (isListingPath(S.path)) S.path += "/" + sort;
      else S.query.set("sort", sort);
      if (sort === "top" || sort === "controversial") S.query.set("t", time || "day");
    }
    reset();
  }

  // src/header/initOptions.ts
  function initOptions() {
    $("#navBack").onclick = () => trail.step(-1);
    $("#navFwd").onclick = () => trail.step(1);
    $("#feeds").onchange = (e) => {
      if (e.target.value) leaveTo(location.origin + "/" + String(cfg.feeds[e.target.value]).replace(/^\/+/, ""));
    };
    $("#saveFeed").onclick = () => {
      const dflt = S.path.split("/").filter(Boolean).pop() || "front page";
      const name = (prompt("Name for this feed:", dflt) || "").trim();
      if (!name) return;
      cfg.feeds[name] = sourceString();
      store.set("feeds", cfg.feeds);
      renderFeeds(name);
    };
    $("#delFeed").onclick = () => {
      const name = $("#feeds").value;
      if (!name || !confirm(`Delete saved feed "${name}"?`)) return;
      delete cfg.feeds[name];
      store.set("feeds", cfg.feeds);
      renderFeeds();
    };
    if (!["all", "videos", "animated", "gifs", "pictures"].includes(cfg.filter)) cfg.filter = "all";
    $("#filter").value = cfg.filter;
    $("#filter").onchange = (e) => {
      cfg.filter = e.target.value;
      store.set("filter", cfg.filter);
      rebuild();
    };
    $("#sort").onchange = () => applySort($("#sort").value, $("#time").value);
    $("#time").onchange = () => applySort($("#sort").value, $("#time").value);
    const auto = new Option("∞", "0");
    auto.title = "Automatic: as many columns as suit the window";
    auto.setAttribute("aria-label", "Automatic");
    dom.colsSel.append(auto);
    for (let n = 1; n <= 15; n++) dom.colsSel.append(new Option(String(n), String(n)));
    dom.colsSel.value = String(clamp(cfg.columns | 0, 0, 15));
    dom.colsSel.onchange = () => {
      cfg.columns = +dom.colsSel.value;
      store.set("columns", cfg.columns);
      layoutCols();
    };
    $("#wide").checked = cfg.wide;
    $("#wide").onchange = (e) => {
      cfg.wide = e.target.checked;
      store.set("wide", cfg.wide);
      layoutCols();
    };
    $("#nsfw").checked = !cfg.blurNsfw;
    dom.app.classList.toggle("blur", cfg.blurNsfw);
    $("#nsfw").onchange = (e) => {
      cfg.blurNsfw = !e.target.checked;
      store.set("blurNsfw", cfg.blurNsfw);
      dom.app.classList.toggle("blur", cfg.blurNsfw);
      syncAutoplay();
    };
    $("#prev").checked = cfg.previews;
    $("#prev").onchange = (e) => {
      cfg.previews = e.target.checked;
      store.set("previews", cfg.previews);
      reset();
    };
  }

  // src/header/constants.ts
  var PACES = Array.from({ length: 13 }, (_, i) => ({
    ms: Math.round((i + 3) * 1e3 / 3),
    text: Math.floor((i + 3) / 3) + "." + "036"[(i + 3) % 3]
  }));
  var PACE_MIN = 1e3;
  var PACE_MAX = 6e4;

  // src/header/fillPace.ts
  function fillPace() {
    const text = PACES.find((p) => p.ms === cfg.galleryMs)?.text ?? String(Math.round(cfg.galleryMs / 10) / 100);
    dom.gmsSel.value = text + " s";
    dom.gmsSel.placeholder = text + " s";
  }

  // src/header/renderBar.ts
  function renderBar() {
    dom.app.classList.toggle("bar-up", cfg.barUp);
    const b = $("#barToggle");
    b.title = cfg.barUp ? "Show the options (or double-click the bar)" : "Hide the options (or double-click the bar)";
    b.setAttribute("aria-expanded", String(!cfg.barUp));
  }

  // src/header/setPace.ts
  function setPace(ms, save = true) {
    ms = clamp(Math.round(ms), PACE_MIN, PACE_MAX);
    cfg.galleryMs = PACES.find((p) => Math.abs(p.ms - ms) <= 50)?.ms ?? ms;
    if (save) store.set("galleryMs", cfg.galleryMs);
    fillPace();
    restartGalleryTimer();
  }

  // src/header/initPlayback.ts
  function initPlayback() {
    $("#autoall").checked = cfg.autoplayAll;
    $("#autoall").onchange = (e) => {
      cfg.autoplayAll = e.target.checked;
      store.set("autoplayAll", cfg.autoplayAll);
      syncAutoplay();
    };
    $("#gauto").checked = cfg.galleryAuto;
    setPace(+cfg.galleryMs || 1333, false);
    $("#gauto").onchange = (e) => {
      cfg.galleryAuto = e.target.checked;
      store.set("galleryAuto", cfg.galleryAuto);
      restartGalleryTimer();
    };
    $("#gmsList").append(...PACES.map((p) => new Option(p.text)));
    dom.gmsSel.onchange = () => {
      const text = dom.gmsSel.value.trim().replace(",", ".").replace(/\s*s$/i, "");
      const step = PACES.find((p) => p.text === text || +p.text === +text), typed = parseFloat(text);
      setPace(step ? step.ms : typed > 0 ? typed * 1e3 : cfg.galleryMs);
      dom.gmsSel.blur();
    };
    dom.gmsSel.onfocus = () => {
      dom.gmsSel.value = "";
    };
    dom.gmsSel.onblur = () => fillPace();
    renderBar();
    $("#barToggle").onclick = () => {
      cfg.barUp = !cfg.barUp;
      store.set("barUp", cfg.barUp);
      renderBar();
    };
    $("header").addEventListener("dblclick", (e) => {
      if (e.target.closest("button,a,input,select,textarea,label")) return;
      getSelection()?.removeAllRanges();
      $("#barToggle").click();
    });
  }

  // src/header/sound/initOptionIcons.ts
  function initOptionIcons() {
    for (const [id, svg] of Object.entries(OPT_ICON)) {
      const n = $("#" + id), ic = el("span", "ic");
      setHTML(ic, svg);
      if (n.tagName === "BUTTON") n.append(ic);
      else n.closest(".chip").prepend(ic);
    }
  }

  // src/header/sound/saveSound.ts
  function saveSound() {
    store.set("volume", cfg.volume);
  }

  // src/header/sound/setVolume.ts
  function setVolume(x) {
    const v = Math.round(clamp(x, 0, 1) * 100) / 100;
    if (v > 0) cfg.volume = v;
    cfg.muted = v === 0;
    renderMute();
    applyMute();
  }

  // src/header/sound/volAt.ts
  function volAt(e) {
    const r = $(".vtrack").getBoundingClientRect();
    setVolume((r.bottom - e.clientY) / (r.height || 1));
  }

  // src/header/sound/volDrop.ts
  function volDrop() {
    if (!st.volHold) return;
    clearTimeout(st.volHold.timer);
    const held = st.volHold.open;
    st.volHold = null;
    if (!held) return;
    saveSound();
    st.volSkip = true;
    setTimeout(() => {
      st.volSkip = false;
    }, 0);
  }

  // src/header/sound/volEnd.ts
  function volEnd() {
    if (st.volDrag) {
      st.volDrag = false;
      saveSound();
    }
  }

  // src/header/sound/initSound.ts
  function initSound() {
    $("#mute").onclick = toggleMute;
    dom.tbMute.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      st.volTouch = e.pointerType !== "mouse";
      if (noSound()) return;
      st.volHold = { y: e.clientY, v: cfg.muted ? 0 : cfg.volume, open: false };
      if (st.volTouch) st.volHold.timer = setTimeout(() => {
        if (st.volHold) {
          st.volHold.open = true;
          showVol(true);
        }
      }, 350);
      try {
        dom.tbMute.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    dom.tbMute.addEventListener("pointermove", (e) => {
      if (!st.volHold) return;
      const dy = st.volHold.y - e.clientY;
      if (!st.volHold.open && Math.abs(dy) > 8) {
        clearTimeout(st.volHold.timer);
        st.volHold.open = true;
        showVol(true);
      }
      if (st.volHold.open) setVolume(st.volHold.v + dy / 110);
    });
    dom.tbMute.addEventListener("pointerup", volDrop);
    dom.tbMute.addEventListener("pointercancel", volDrop);
    dom.tbMute.onclick = () => {
      if (st.volSkip) {
        st.volSkip = false;
        return;
      }
      if (noSound()) lbMute();
      else if (!st.volTouch) showVol(dom.volPop.hidden);
      else if (dom.volPop.hidden) showVol(true);
      else lbMute();
    };
    dom.tbMute.addEventListener("wheel", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (noSound()) return;
      setVolume((cfg.muted ? 0 : cfg.volume) - Math.sign(e.deltaY) * 0.05);
      saveSound();
    }, { passive: false });
    dom.volPop.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      st.volDrag = true;
      try {
        dom.volPop.setPointerCapture(e.pointerId);
      } catch {
      }
      volAt(e);
    });
    dom.volPop.addEventListener("pointermove", (e) => {
      if (st.volDrag) volAt(e);
    });
    dom.volPop.addEventListener("pointerup", volEnd);
    dom.volPop.addEventListener("pointercancel", volEnd);
    dom.volPop.addEventListener("click", (e) => e.stopPropagation());
    dom.root.addEventListener("pointerdown", (e) => {
      if (!dom.volPop.hidden && !e.composedPath().includes(dom.volPop.parentNode)) showVol(false);
    }, true);
  }

  // src/lightbox/backdrop.ts
  function backdrop(t) {
    return t === dom.stage || t === dom.lb || t === dom.tb || t === dom.cap || t.parentNode === dom.cap && t.classList.contains("row");
  }

  // src/lightbox/jumpPost.ts
  function jumpPost(d) {
    const cur = S.slides[st.lbIdx];
    if (!cur) return;
    const to = d < 0 ? S.slides[cur.first - 1]?.first : cur.first + cur.count;
    if (S.slides[to]) showSlide(to);
  }

  // src/lightbox/stepItem.ts
  function stepItem(d) {
    const cur = S.slides[st.lbIdx];
    if (cur && cur.count > 1) showSlide(cur.first + (cur.pos + d + cur.count) % cur.count);
  }

  // src/lightbox/zoom/constants.ts
  var DOUBLE_ZOOM = 2.5;
  var WHEEL_STEPS = false;

  // src/lightbox/zoom/zoomAt.ts
  function zoomAt(z, cx, cy) {
    const m = media();
    z = clamp(z, 1, 10);
    if (!m || z === 1) {
      resetZoom();
      return;
    }
    const r = m.getBoundingClientRect();
    const k = 1 - z / st.zoom;
    st.panX += (cx - r.left) * k;
    st.panY += (cy - r.top) * k;
    st.zoom = z;
    drawZoom();
  }

  // src/lightbox/initLightbox.ts
  function initLightbox() {
    st.navWatch = new ResizeObserver(placeNav);
    $(".prev.jump").onclick = () => jumpPost(-1);
    $(".next.jump").onclick = () => jumpPost(1);
    $(".prev.step").onclick = () => stepItem(-1);
    $(".next.step").onclick = () => stepItem(1);
    $(".lbclose").onclick = closeLb;
    dom.lb.addEventListener("click", (e) => {
      if (st.panned) {
        st.panned = false;
        return;
      }
      const t = e.composedPath()[0], m = media();
      const r = m && (t === m || t === dom.stage) ? m.getBoundingClientRect() : null;
      const onMedia = !!r && (t === m || r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
      if (onMedia) {
        const video = m.tagName === "VIDEO";
        st.taps = e.timeStamp - st.tapAt < 400 && Math.hypot(e.clientX - st.tapX, e.clientY - st.tapY) < 30 ? st.taps + 1 : 1;
        st.tapAt = e.timeStamp;
        st.tapX = e.clientX;
        st.tapY = e.clientY;
        if (st.taps === 2) {
          if (video) togglePlay();
          if (st.zoom === 1) zoomAt(DOUBLE_ZOOM, e.clientX, e.clientY);
        } else if (st.taps >= 3) {
          st.taps = 0;
          resetZoom();
        } else if (video && st.taps === 1) togglePlay();
        return;
      }
      st.taps = 0;
      if (!backdrop(t)) return;
      if (st.zoom !== 1) {
        resetZoom();
        return;
      }
      if (dom.reportBox.hidden) closeLb();
      else hidePanels();
    });
    dom.lb.addEventListener("mousedown", (e) => {
      if (e.button === 1) e.preventDefault();
    });
    dom.lb.addEventListener("auxclick", (e) => {
      if (e.button === 1) {
        e.preventDefault();
        closeLb();
      }
    });
  }

  // src/lightbox/toolbar/constants.ts
  var FITS = ["contain", "width"];
  var SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

  // src/lightbox/toolbar/eachVideo.ts
  function eachVideo(fn) {
    return dom.stage.querySelectorAll("video").forEach(fn);
  }

  // src/lightbox/toolbar/fsChanged.ts
  function fsChanged() {
    const was = st.lbFull, ours = st.fsByUs;
    st.lbFull = dom.root.fullscreenElement === dom.lb;
    st.fsByUs = false;
    if (was && !st.lbFull && !ours && dom.lb.classList.contains("open")) {
      if (!dom.reportBox.hidden) hidePanels();
      else if (!dom.cmtBox.hidden) closeComments();
      else closeLb();
    }
  }

  // src/lightbox/toolbar/initToolbar.ts
  function initToolbar() {
    if (!FITS.includes(cfg.fit)) cfg.fit = "contain";
    if (!SPEEDS.includes(cfg.speed)) cfg.speed = 1;
    $("#tbFit").onclick = toggleFit;
    $("#tbSpeed").onchange = (e) => {
      cfg.speed = +e.target.value;
      store.set("speed", cfg.speed);
      eachVideo((v) => {
        v.defaultPlaybackRate = v.playbackRate = cfg.speed;
      });
      e.target.blur();
    };
    $("#tbLoop").onclick = () => {
      cfg.loop = !cfg.loop;
      store.set("loop", cfg.loop);
      renderToolbar();
      eachVideo((v) => {
        v.loop = cfg.loop;
      });
    };
    $("#tbCaption").onclick = () => {
      cfg.caption = !cfg.caption;
      store.set("caption", cfg.caption);
      renderToolbar();
    };
    dom.lb.addEventListener("mousemove", wake2);
    dom.lb.addEventListener("touchstart", wake2, { passive: true });
    ["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => document.addEventListener(ev, () => {
      fsChanged();
      wake2();
    }));
  }

  // src/lightbox/touch/constants.ts
  var FLICK_MS = 250;
  var SCRUB_SPAN = 60;

  // src/lightbox/touch/initTouch.ts
  function initTouch() {
    dom.app.addEventListener("touchstart", (e) => {
      st.edge = null;
      if (e.touches.length !== 1 || !dom.app.classList.contains("open") || dom.lb.classList.contains("open") || st.zoom !== 1) return;
      const { clientX: x, clientY: y } = e.touches[0], d = x <= 24 ? -1 : x >= innerWidth - 24 ? 1 : 0;
      if (d && trail.peek(d)) st.edge = { d, x, y };
    }, { capture: true, passive: true });
    dom.app.addEventListener("touchend", (e) => {
      const from = st.edge;
      st.edge = null;
      if (!from) return;
      const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
      if (dx * -from.d > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) trail.step(from.d);
    }, { capture: true, passive: true });
    dom.app.addEventListener("touchcancel", () => {
      st.edge = null;
    }, { capture: true, passive: true });
    dom.lb.addEventListener("touchstart", (e) => {
      const t = e.composedPath()[0];
      if (st.edge || e.touches.length > 1 || dom.cmtBox.contains(t) || dom.reportBox.contains(t) || dom.vc.contains(t) || dom.tb.contains(t)) {
        st.touch = null;
        return;
      }
      const atEnd = dom.stage.scrollTop + dom.stage.clientHeight >= dom.stage.scrollHeight - 1;
      const { clientX: x, clientY: y } = e.touches[0];
      st.touch = { x, y, atEnd, at: e.timeStamp, video: null };
      const v = lbVideo(), fromEdge = x <= 24 || x >= innerWidth - 24;
      if (v && !fromEdge && v.duration > 0 && Number.isFinite(v.duration)) st.touch.video = v;
    }, { passive: true });
    dom.lb.addEventListener("touchmove", (e) => {
      const v = st.touch && st.touch.video;
      if (!v || st.zoom !== 1 || e.touches.length > 1) return;
      const { clientX: x, clientY: y } = e.touches[0];
      if (!st.touch.scrub) {
        const dx = x - st.touch.x;
        if (e.timeStamp - st.touch.at < FLICK_MS || Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(y - st.touch.y)) return;
        st.touch.scrub = { x, time: v.currentTime };
      }
      const span2 = Math.min(v.duration, SCRUB_SPAN);
      try {
        v.currentTime = clamp(st.touch.scrub.time + (x - st.touch.scrub.x) / (dom.lb.clientWidth || 1) * span2, 0, Math.max(0, v.duration - 0.05));
      } catch {
      }
    }, { passive: true });
    dom.lb.addEventListener("touchend", (e) => {
      const from = st.touch;
      st.touch = null;
      if (!from || from.scrub || st.zoom !== 1) return;
      const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) >= Math.abs(dy)) showSlide(st.lbIdx + (dx < 0 ? 1 : -1));
      else if (dy < -80 && -dy > Math.abs(dx) * 1.5 && from.atEnd) closeLb();
    }, { passive: true });
    dom.lb.addEventListener("touchcancel", () => {
      st.touch = null;
    }, { passive: true });
  }

  // src/lightbox/videobar/seekAt.ts
  function seekAt(e) {
    const v = lbVideo();
    if (!v || !(v.duration > 0) || !Number.isFinite(v.duration)) return;
    const r = dom.vseek.getBoundingClientRect();
    try {
      v.currentTime = clamp((e.clientX - r.left) / (r.width || 1), 0, 1) * Math.max(0, v.duration - 0.05);
    } catch {
    }
    renderVc();
  }

  // src/lightbox/videobar/initVideoBar.ts
  function initVideoBar() {
    setHTML($("#vcFull"), VC_ICON.full);
    $("#vcPlay").onclick = togglePlay;
    $("#vcFull").onclick = toggleFullscreen;
    dom.vseek.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      st.vcDrag = true;
      try {
        dom.vseek.setPointerCapture(e.pointerId);
      } catch {
      }
      seekAt(e);
    });
    dom.vseek.addEventListener("pointermove", (e) => {
      if (st.vcDrag) seekAt(e);
    });
    for (const ev of ["pointerup", "pointercancel"]) dom.vseek.addEventListener(ev, () => {
      st.vcDrag = false;
    });
  }

  // src/lightbox/zoom/mid.ts
  function mid(e) {
    return [(e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2];
  }

  // src/lightbox/zoom/span.ts
  function span(e) {
    return Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
  }

  // src/lightbox/zoom/pinchMove.ts
  function pinchMove(e) {
    if (!st.pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const [x, y] = mid(e);
    zoomAt(st.pinch.z * span(e) / st.pinch.d, x, y);
    if (st.zoom !== 1) {
      st.panX += x - st.pinch.x;
      st.panY += y - st.pinch.y;
      drawZoom();
    }
    st.pinch.x = x;
    st.pinch.y = y;
  }

  // src/lightbox/zoom/initZoom.ts
  function initZoom() {
    dom.lb.addEventListener("wheel", (e) => {
      const t = e.composedPath()[0];
      if (!dom.lb.classList.contains("open") || dom.reportBox.contains(t) || dom.cmtBox.contains(t)) return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 600 : 1);
      if (e.ctrlKey) {
        e.preventDefault();
        zoomAt(st.zoom * Math.exp(-dy * 2e-3), e.clientX, e.clientY);
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const canScroll = dy > 0 ? dom.stage.scrollTop + dom.stage.clientHeight < dom.stage.scrollHeight - 1 : dom.stage.scrollTop > 0;
      if (WHEEL_STEPS && st.zoom === 1 && dom.stage.contains(t) && canScroll) return;
      const m = media(), r = m?.getBoundingClientRect();
      if (!WHEEL_STEPS || st.zoom !== 1 || r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        e.preventDefault();
        zoomAt(st.zoom * Math.exp(-dy * 2e-3), e.clientX, e.clientY);
        st.zoomWheelAt = e.timeStamp;
        return;
      }
      e.preventDefault();
      if (e.timeStamp - st.zoomWheelAt < 400) {
        st.zoomWheelAt = e.timeStamp;
        return;
      }
      if (e.timeStamp - st.wheelAt > 200) st.wheelSum = 0;
      st.wheelAt = e.timeStamp;
      st.wheelSum += dy;
      if (Math.abs(st.wheelSum) < 50 || e.timeStamp - st.stepAt < 300) return;
      st.stepAt = e.timeStamp;
      showSlide(st.lbIdx + Math.sign(st.wheelSum), Math.sign(st.wheelSum));
      st.wheelSum = 0;
    }, { passive: false });
    dom.lb.addEventListener("touchstart", (e) => {
      const t = e.composedPath()[0];
      if (e.touches.length !== 2 || !media() || !(t === dom.stage || dom.stage.contains(t))) {
        st.pinch = null;
        return;
      }
      const [x, y] = mid(e);
      st.pinch = { d: span(e), z: st.zoom, x, y };
      st.drag = null;
      dom.stage.classList.remove("panning");
      dom.lb.addEventListener("touchmove", pinchMove, { passive: false });
    }, { passive: true });
    for (const ev of ["touchend", "touchcancel"]) dom.lb.addEventListener(ev, (e) => {
      if (e.touches.length >= 2) return;
      st.pinch = null;
      dom.lb.removeEventListener("touchmove", pinchMove);
    }, { passive: true });
    dom.lb.addEventListener("gesturestart", (e) => e.preventDefault());
    dom.lb.addEventListener("pointerdown", () => {
      st.panned = false;
    }, true);
    dom.stage.addEventListener("pointerdown", (e) => {
      if (e.button || st.pinch) return;
      if (st.zoom === 1) {
        if (e.pointerType !== "mouse" || e.composedPath()[0] === dom.stage || dom.stage.scrollHeight <= dom.stage.clientHeight + 1) return;
        e.preventDefault();
        st.drag = { scroll: true, top: dom.stage.scrollTop, left: dom.stage.scrollLeft, sx: e.clientX, sy: e.clientY };
        dom.stage.classList.add("panning");
        try {
          dom.stage.setPointerCapture(e.pointerId);
        } catch {
        }
        return;
      }
      e.preventDefault();
      st.drag = { x: e.clientX - st.panX, y: e.clientY - st.panY, sx: e.clientX, sy: e.clientY };
      dom.stage.classList.add("panning");
      try {
        dom.stage.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    dom.stage.addEventListener("pointermove", (e) => {
      if (!st.drag || st.pinch) return;
      if (st.drag.scroll) {
        dom.stage.scrollTop = st.drag.top - (e.clientY - st.drag.sy);
        dom.stage.scrollLeft = st.drag.left - (e.clientX - st.drag.sx);
        return;
      }
      st.panX = e.clientX - st.drag.x;
      st.panY = e.clientY - st.drag.y;
      drawZoom();
    });
    for (const ev of ["pointerup", "pointercancel"]) {
      dom.stage.addEventListener(ev, (e) => {
        if (!st.drag) return;
        st.panned = Math.hypot(e.clientX - st.drag.sx, e.clientY - st.drag.sy) > 4;
        st.drag = null;
        dom.stage.classList.remove("panning");
      });
    }
  }

  // src/plugins/sites/generic/constants.ts
  var NEXT_TEXT = /^\s*(next|next page|older|older posts|more|›|»|→|>|>>)\s*$/i;
  var VID_FILE = /\.(?:mp4|webm|m4v|mov)(?=[/?#]|$)/i;

  // src/plugins/sites/generic/videoIn.ts
  function videoIn(html, base) {
    const doc = new DOMParser().parseFromString(trusted(html), "text/html");
    const found = [];
    for (const n of doc.querySelectorAll("video[src],video source[src]")) {
      found.push([n.getAttribute("src"), ["label", "title", "res", "size"].map((k) => n.getAttribute(k) || "").join(" ")]);
    }
    for (const n of doc.querySelectorAll('meta[property^="og:video"],meta[name="twitter:player:stream"]')) found.push([n.getAttribute("content"), ""]);
    for (const m of html.matchAll(/["']?(?:video_(?:alt_)?url\d*|contentUrl|videoUrl|file|src)["']?\s*[:=]\s*["'](https?:[^"'\s]+)["']/g)) {
      found.push([m[1].replace(/\\\//g, "/"), ""]);
    }
    let best = "", score = -1;
    for (const [u, label] of found) {
      const url = VID_FILE.test(u || "") ? abs(u, base) : "";
      const q = +(/(\d{3,4})p?\b/.exec(label) || /(\d{3,4})p\b/.exec(url) || [0, 0])[1];
      if (url && q > score) {
        best = url;
        score = q;
      }
    }
    return best;
  }

  // src/plugins/sites/generic/webFull.ts
  function webFull(item) {
    const page = item.page;
    if (!page) return null;
    if (!st.pageVideo.has(page)) {
      st.pageVideo.set(page, fetch(page, { credentials: "same-origin" }).then((r) => r.ok ? r.text() : "").then((html) => {
        const url = html ? videoIn(html, page) : "";
        if (!url || st.videoFrom.has(url) && st.videoFrom.get(url) !== page) return "";
        st.videoFrom.set(url, page);
        return url;
      }).catch(() => ""));
    }
    return st.pageVideo.get(page).then((url) => {
      if (item.page !== page) return false;
      item.page = "";
      if (!url || url === item.src) return false;
      if (item.type === "image") item.thumb = item.thumb || item.src;
      Object.assign(item, { type: "video", src: url, sound: void 0, animated: false, gif: false });
      return true;
    });
  }

  // src/loading/maybeRestore.ts
  function maybeRestore() {
    const r = S.restore;
    if (!r) return;
    const i = S.slides.findIndex((sl) => sl.post.name === r.id && sl.pos === r.pos);
    if (i >= 0) {
      S.restore = null;
      openLb(i);
      return;
    }
    if (S.done || ++S.restoreTries > 12) S.restore = null;
  }

  // src/plugins/sites/generic/grow.ts
  function grow() {
    return new Promise((resolve) => {
      let quiet;
      const done = () => {
        mo.disconnect();
        clearTimeout(quiet);
        clearTimeout(cap);
        resolve();
      };
      const mo = new MutationObserver(() => {
        clearTimeout(quiet);
        quiet = setTimeout(done, 500);
      });
      mo.observe(document.body, { childList: true, subtree: true });
      const cap = setTimeout(done, 4e3);
      quiet = setTimeout(done, 1500);
      scrollTo(0, (document.scrollingElement || document.documentElement).scrollHeight);
    });
  }

  // src/util/mediaKey.ts
  function mediaKey(items) {
    return items.map((it) => {
      let u = it.src || "";
      try {
        const p = new URL(u);
        u = p.host.replace(/^www\./, "") + p.pathname;
      } catch {
      }
      return u.toLowerCase().replace(/\.(jpe?g|png|webp|avif|gifv?|mp4)$/, "");
    }).sort().join("|");
  }

  // src/plugins/sites/generic/harvest.ts
  function harvest(found, g) {
    let added = 0;
    for (const c of pickGrid(found, g.sigs)) {
      if (g.done.has(c.node)) continue;
      g.done.add(c.node);
      const item = { type: c.type, src: c.src, thumb: c.thumb, w: c.w, h: c.h, animated: !!c.animated, gif: !!c.gif, external: !!c.external };
      if (c.tile) item.tile = c.tile;
      if (c.link && !c.external && !c.gif && (c.tile || c.type === "image") && c.link.split("#")[0] !== location.href.split("#")[0] && new URL(c.link).origin === location.origin) item.page = c.link;
      const key = mediaKey([item]);
      if (key) {
        if (S.media.has(key)) continue;
        S.media.add(key);
      }
      let file = c.src.split(/[?#]/)[0].split("/").pop() || "";
      try {
        file = decodeURIComponent(file);
      } catch {
      }
      const post = { name: "web:" + (key || c.src), title: c.title || file, link: c.link || c.src, url: c.link || c.src };
      S.all.push({ post, items: [item] });
      if (!matchesFilter(item)) continue;
      addPost(post, [item]);
      added++;
    }
    return added;
  }

  // src/plugins/sites/generic/findNext.ts
  function findNext(doc, base, g) {
    const links = [
      doc.querySelector('link[rel~="next"][href]'),
      doc.querySelector('a[rel~="next"][href]'),
      ...[...doc.querySelectorAll("a[href]")].filter((a) => NEXT_TEXT.test(a.textContent) || /\bnext\b/i.test((a.getAttribute("aria-label") || "") + " " + (a.getAttribute("class") || "")))
    ];
    for (const n of links) {
      const u = n ? abs(n.getAttribute("href"), base).split("#")[0] : "";
      if (u && new URL(u).origin === location.origin && !g.visited.has(u)) return u;
    }
    return "";
  }

  // src/plugins/sites/generic/nextPage.ts
  async function nextPage(g, gen) {
    if (g.next === void 0) g.next = findNext(document, location.href, g);
    const url = g.next;
    if (!url) return 0;
    g.visited.add(url);
    g.next = "";
    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok || gen !== S.gen) return 0;
    const doc = new DOMParser().parseFromString(trusted(await res.text()), "text/html");
    if (gen !== S.gen) return 0;
    g.next = findNext(doc, url, g);
    return harvest(scan(doc, url, false), g);
  }

  // src/plugins/sites/generic/webState.ts
  function webState() {
    return st.G && st.G.gen === S.gen ? st.G : st.G = {
      gen: S.gen,
      done: /* @__PURE__ */ new WeakSet(),
      sigs: /* @__PURE__ */ new Set(),
      noGrow: 0,
      next: void 0,
      visited: /* @__PURE__ */ new Set([location.href.split("#")[0]])
    };
  }

  // src/plugins/sites/generic/webLoad.ts
  async function webLoad() {
    if (S.loading || S.done) return;
    S.loading = true;
    const gen = S.gen, g = webState();
    setStatus("Loading…");
    try {
      let added = harvest(scan(document, location.href, true), g);
      if (!added && g.noGrow < 2) {
        await grow();
        if (gen !== S.gen) return;
        added = harvest(scan(document, location.href, true), g);
        g.noGrow = added ? 0 : g.noGrow + 1;
      }
      if (!added) {
        added = await nextPage(g, gen);
        if (gen !== S.gen) return;
      }
      if (!added && g.noGrow >= 2 && !g.next) S.done = true;
      S.emptyStreak = added ? 0 : S.emptyStreak + 1;
      updateCount();
      refreshStatus();
      maybeRestore();
    } catch (e) {
      if (gen === S.gen) setStatus(e.message || String(e), true);
    } finally {
      if (gen === S.gen) {
        S.loading = false;
        if (S.restore && !S.done) loadMore();
        else maybeFill(true);
      }
    }
  }

  // src/plugins/sites/generic/generic.ts
  var generic = {
    cls: "web",
    referrer: "",
    // other sites often refuse their media without their own referer
    hidePage: false,
    // the page stays rendered: its lazy loading and infinite scroll feed the gallery
    load: webLoad,
    full: webFull,
    postHref: (post) => post.link,
    key: () => false,
    fabHidden: fabOff,
    // The site, plus the last part of the address when the page is not the site's front page.
    where() {
      let last = location.pathname.split("/").filter(Boolean).pop() || "";
      try {
        last = decodeURIComponent(last);
      } catch {
      }
      last = last.replace(/\.(html?|php|aspx?)$/i, "").replace(/[-_+]+/g, " ").trim();
      if (last.length > 26) last = last.slice(0, 25) + "…";
      return { text: location.hostname.replace(/^www\./i, "") + (last ? " › " + last : ""), title: location.href };
    },
    button: syncFab,
    start: syncFab
  };

  // src/plugins/sites/reddit/media/pickThumb.ts
  function pickThumb(resolutions, source, target = 640) {
    const list = [...resolutions || [], source].filter(Boolean);
    if (!list.length) return "";
    return (list.find((r) => r.width >= target) || list[list.length - 1]).url;
  }

  // src/plugins/sites/reddit/media/redditBase.ts
  function redditBase(fallbackUrl) {
    const m = /^(https:\/\/v\.redd\.it\/[^/]+)\//.exec(fallbackUrl || "");
    return m ? m[1] : "";
  }

  // src/plugins/sites/reddit/media/smallDash.ts
  function smallDash(u, h) {
    return h > 480 ? u.replace(/DASH_\d+(\.mp4)/, "DASH_480$1") : "";
  }

  // src/plugins/sites/reddit/media/extractMedia.ts
  function extractMedia(post) {
    const src = post.crosspost_parent_list?.[0] || post;
    const prev = src.preview?.images?.[0];
    const prevThumb = prev ? pickThumb(prev.resolutions, prev.source) : "";
    const url = src.url_overridden_by_dest || src.url || "";
    if (src.is_gallery && src.gallery_data && src.media_metadata) {
      const out = [];
      for (const g of src.gallery_data.items) {
        const m = src.media_metadata[g.media_id];
        if (!m || m.status !== "valid" || !m.s) continue;
        const isGif = m.e === "AnimatedImage" && (!m.m || /gif/i.test(m.m));
        const thumb = m.p?.length ? (m.p.find((r) => r.x >= 640) || m.p[m.p.length - 1]).u : m.s.u || m.s.gif;
        if (m.e === "AnimatedImage" && m.s.mp4) {
          out.push({ type: "video", src: m.s.mp4, thumb, w: m.s.x, h: m.s.y, animated: true, gif: isGif, sound: false });
        } else if (m.s.u || m.s.gif) {
          out.push({ type: "image", src: m.s.u || m.s.gif, thumb, w: m.s.x, h: m.s.y, animated: m.e === "AnimatedImage", gif: isGif });
        }
      }
      return out;
    }
    const rv = src.secure_media?.reddit_video || src.media?.reddit_video;
    if (rv?.fallback_url) {
      const silent = !!rv.is_gif || rv.has_audio === false;
      return [{
        type: "video",
        src: rv.fallback_url,
        tile: smallDash(rv.fallback_url, rv.height),
        thumb: prevThumb,
        w: rv.width,
        h: rv.height,
        audio: silent ? "" : redditBase(rv.fallback_url),
        dash: rv.dash_url || "",
        sound: silent ? false : rv.has_audio,
        // undefined when Reddit does not say
        animated: !!rv.is_gif,
        gif: !!rv.is_gif
        // Reddit converts uploaded GIFs into looping "videos"
      }];
    }
    const rg = /redgifs\.com\/(?:watch|ifr)\/([a-z0-9]+)/i.exec(url)?.[1]?.toLowerCase();
    const gifMp4 = prev?.variants?.mp4?.source;
    if (gifMp4?.url) {
      const small = prev.variants.mp4.resolutions?.find((r) => r.width >= 640);
      return [{
        type: "video",
        src: gifMp4.url,
        tile: small?.url,
        thumb: prevThumb,
        w: gifMp4.width,
        h: gifMp4.height,
        animated: true,
        gif: !rg,
        ...rg ? { redgifs: rg } : { sound: false }
      }];
    }
    const rvp = src.preview?.reddit_video_preview;
    if (rvp?.fallback_url) {
      return [{
        type: "video",
        src: rvp.fallback_url,
        tile: smallDash(rvp.fallback_url, rvp.height),
        thumb: prevThumb,
        w: rvp.width,
        h: rvp.height,
        animated: rvp.is_gif !== false,
        ...rg ? { redgifs: rg } : { sound: false }
      }];
    }
    if (/\.gifv(\?|$)/i.test(url)) {
      return [{ type: "video", src: url.replace(/\.gifv(\?.*)?$/i, ".mp4"), thumb: prevThumb, w: prev?.source?.width, h: prev?.source?.height, animated: true, gif: true }];
    }
    if (/\.(jpe?g|png|gif|webp|avif)(\?|$)/i.test(url) || src.post_hint === "image" || /^https?:\/\/(i\.redd\.it|i\.imgur\.com)\//i.test(url)) {
      return [{ type: "image", src: url, thumb: prevThumb || url, w: prev?.source?.width, h: prev?.source?.height, animated: /\.gif(\?|$)/i.test(url), gif: /\.gif(\?|$)/i.test(url) }];
    }
    if (cfg.previews && prev?.source?.url) {
      return [{ type: "image", src: prev.source.url, thumb: prevThumb, w: prev.source.width, h: prev.source.height, external: true }];
    }
    return [];
  }

  // src/plugins/sites/reddit/source/jsonUrl.ts
  function jsonUrl() {
    const q = new URLSearchParams(S.query);
    q.set("raw_json", "1");
    q.set("limit", "100");
    q.delete("count");
    if (S.after) q.set("after", S.after);
    else q.delete("after");
    return `${location.origin}${S.path ? S.path + ".json" : "/.json"}?${q}`;
  }

  // src/plugins/sites/reddit/media/redditLoad.ts
  async function redditLoad() {
    if (S.loading || S.done) return;
    S.loading = true;
    const gen = S.gen;
    setStatus("Loading…");
    try {
      const res = await redditGet(jsonUrl());
      if (!res.ok) {
        throw new Error(
          res.status === 429 ? "Reddit is rate limiting requests (429). Wait a moment, then click here to retry." : res.status === 403 ? "Reddit refused access (403). The feed may be private, quarantined or age-gated. Click here to retry." : res.status === 404 ? "Nothing found at this address (404)." : `Request failed (HTTP ${res.status}). Click here to retry.`
        );
      }
      let json;
      try {
        json = await res.json();
      } catch {
        throw new Error("Reddit did not return a listing for this page.");
      }
      if (gen !== S.gen) return;
      const listing = Array.isArray(json) ? json[0] : json;
      const children = listing?.data?.children || [];
      S.after = listing?.data?.after || null;
      if (!S.after) S.done = true;
      let added = 0;
      for (const c of children) {
        if (c.kind !== "t3") continue;
        const post = c.data;
        if (S.seen.has(post.name)) continue;
        S.seen.add(post.name);
        const items = extractMedia(post);
        if (!items.length) continue;
        const key = mediaKey(items);
        if (key) {
          if (S.media.has(key)) {
            S.dupes++;
            continue;
          }
          S.media.add(key);
        }
        S.all.push({ post, items });
        const shown = items.filter(matchesFilter);
        if (!shown.length) continue;
        addPost(post, shown);
        added++;
      }
      S.emptyStreak = added ? 0 : S.emptyStreak + 1;
      updateCount();
      refreshStatus();
      maybeRestore();
    } catch (e) {
      if (gen === S.gen) setStatus(e.message || String(e), true);
    } finally {
      if (gen === S.gen) {
        S.loading = false;
        if (S.restore && !S.done) loadMore();
        else maybeFill(true);
      }
    }
  }

  // src/plugins/sites/reddit/redditWhere.ts
  function redditWhere() {
    const p = S.path.split("/").filter(Boolean);
    if (SORTS.includes(p[p.length - 1])) p.pop();
    const few = (list) => {
      const a = list.split("+");
      return a.length > 3 ? a.slice(0, 2).join("+") + ` +${a.length - 2} more` : list;
    };
    let text;
    if (!p.length) text = "front page";
    else if (p[0] === "r" && p[1]) text = "r/" + few(p[1]) + (p[2] === "comments" ? " › post" : p[2] ? " › " + p[2] : "");
    else if ((p[0] === "user" || p[0] === "u") && p[1]) text = "u/" + p[1] + (p[2] === "m" && p[3] ? "/m/" + p[3] : p[2] ? " › " + p[2] : "");
    else text = p.slice(0, 2).join("/");
    const q = S.query.get("q");
    if (q) text += ": " + (q.length > 24 ? q.slice(0, 23) + "…" : q);
    return { text, title: location.origin + S.path + "/" };
  }

  // src/plugins/sites/reddit/reddit.ts
  var reddit = {
    cls: "reddit",
    referrer: "no-referrer",
    hidePage: true,
    // Reddit's own feed and players stop rendering under the gallery
    load: redditLoad,
    postHref: (post) => location.origin + post.permalink + HANDOFF,
    key(e, lbOpen) {
      if (!lbOpen || e.ctrlKey || e.metaKey || e.altKey || !/^c$/i.test(e.key)) return false;
      toggleComments(S.slides[st.lbIdx].post);
      return true;
    },
    fabHidden: () => false,
    where: redditWhere,
    button: syncFab,
    start: syncFab
  };

  // src/plugins/sites/sites.ts
  var sites = [
    { name: "reddit", match: (host) => /(^|\.)reddit\.com$/i.test(host), plugin: reddit },
    { name: "generic", match: () => true, plugin: generic }
  ];

  // src/plugins/sites/pickSite.ts
  function pickSite() {
    return sites.find((s) => s.match(location.hostname)).plugin;
  }

  // src/plugins/sites/reddit/comments/initComments.ts
  function initComments() {
    $("#cmClose").onclick = closeComments;
    $("#cmSort").onchange = (e) => {
      cfg.cmtSort = e.target.value;
      store.set("cmtSort", cfg.cmtSort);
      e.target.blur();
      if (st.cmtPost) loadComments(st.cmtPost);
    };
  }

  // src/plugins/sites/reddit/report/initReport.ts
  function initReport() {
    REPORT_REASONS.forEach((r) => dom.reasonSel.append(new Option(r, r)));
    $("#reportCancel").onclick = hidePanels;
    $("#reportSend").onclick = async () => {
      const post = st.reportPost;
      if (!post) return;
      const reason = dom.reasonSel.value;
      const other = $("#reportText").value.trim();
      hidePanels();
      try {
        await api("/api/report", {
          thing_id: post.name,
          reason,
          ...reason === "other" || other ? { other_reason: other || reason } : {}
        });
        post._reported = true;
        toast("Report sent");
      } catch (e) {
        toast(e.message || String(e));
      }
      syncActions(post);
    };
  }

  // src/tiles/initTiles.ts
  function initTiles() {
    st.io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        const t = en.target;
        t._vis = en.isIntersecting;
        if (!en.isIntersecting && t === st.heldTile) holdTile(null);
        if (!t._vid) continue;
        clearTimeout(t._due);
        if (!en.isIntersecting) {
          t._hover = false;
          t._stop();
        } else if (cfg.autoplayAll) t._due = setTimeout(() => {
          if (t.isConnected && canAutoplay(t)) t._play();
        }, 150);
      }
    }, { root: dom.scroller });
    st.lazy = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        st.lazy.unobserve(en.target);
        en.target._load();
      }
    }, { root: dom.scroller, rootMargin: "150% 0px" });
    window.addEventListener("focus", wake);
    window.addEventListener("pageshow", wake);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        S.tiles.forEach((t) => {
          t.el._hover = false;
          t.el._stop?.();
        });
        const v = dom.lb.classList.contains("open") && lbVideo();
        st.bgPaused = v && !v.paused ? v : null;
        st.bgPaused?.pause();
        clearInterval(st.galleryTimer);
        st.galleryTimer = null;
        clearInterval(st.navTimer);
        st.navTimer = null;
        return;
      }
      wake();
      if (st.bgPaused && st.bgPaused === lbVideo()) startVideo(st.bgPaused);
      st.bgPaused = null;
      navWatchStart();
      maybeFill(false);
    });
  }

  // src/styles/main.scss
  var main_default = `:host{all:initial}*{box-sizing:border-box}[hidden]{display:none !important}.app:not(.reddit) .rd{display:none !important}button,select,input{font:inherit;color:inherit}.fab,.app{z-index:2147483647}.fab{position:fixed;left:50%;top:0;translate:-50% 0;height:auto;display:flex;align-items:center;font:600 13px/1 "Avenir Next","Segoe UI Variable",system-ui,sans-serif;color:#1c1d20;background:#e9b44c;border:0;border-radius:0 0 10px 10px;padding:3px 11px 4px;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.3);opacity:.8;transition:opacity .15s,padding .18s;touch-action:none;user-select:none;-webkit-user-select:none;transform-origin:50% 0}.fab svg{display:block;width:13px;height:13px;fill:currentColor;pointer-events:none;flex:none}.fab .fl,.fab .fu{max-width:0;overflow:hidden;white-space:nowrap;opacity:0;transition:max-width .18s,opacity .15s,margin .18s,padding .18s}.fab .fu{font-size:11px;border-radius:999px;background:#1c1d20;color:#f0c666}.fab:is(:hover,:focus-visible,.drag){opacity:1;padding:7px 14px 8px;background:#f0c266}.fab:is(:hover,:focus-visible,.drag) .fl{max-width:90px;opacity:1;margin-left:7px}.fab:is(:hover,:focus-visible,.drag) .fu{max-width:150px;opacity:1;margin-left:9px;padding:4px 9px}.fab .fu:hover{background:#000;color:#fff}.fab.free{border-radius:999px;padding:7px;box-shadow:0 6px 22px rgba(0,0,0,.4);transform-origin:50% 50%}.fab.free:is(:hover,:focus-visible,.drag){padding:8px 14px}.fab.drag{cursor:grabbing;transition:none}.fab.new::after{content:"";position:absolute;right:-3px;bottom:-3px;width:8px;height:8px;border-radius:50%;background:#e5484d;box-shadow:0 0 0 2px #1c1d20}.fab.new{animation:wg-jig 5s ease-in-out 3}.fab.new:is(:hover,.drag){animation:none}@keyframes wg-jig{0%,14%,100%{transform:none}2%{transform:rotate(-11deg)}4.5%{transform:rotate(9deg)}7%{transform:rotate(-7deg)}9.5%{transform:rotate(4deg)}12%{transform:rotate(-2deg)}}@media(prefers-reduced-motion: reduce){.fab.new{animation:none}}.app{--bg:#17181b;--panel:#1f2024;--ctl:#2a2c31;--ctl-h:#34373d;--line:#393c42;--text:#ece9e3;--mute:#9a9ca3;--faint:#6c6f76;--acc:#e9b44c;--acc-ink:#1c1d20;position:fixed;inset:0;display:none;flex-direction:column;background:var(--bg);color:var(--text);color-scheme:dark;font:14px/1.4 "Avenir Next","Segoe UI Variable",system-ui,sans-serif}.app.open{display:flex}header{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:10px 96px 10px 16px;background:var(--panel);border-bottom:1px solid #2b2d32;box-shadow:0 1px 12px rgba(0,0,0,.25);position:relative;z-index:1}.bar-up header{padding-block:5px;min-height:42px;flex-wrap:nowrap}.bar-up .end{min-width:0}.bar-up #count{min-width:0;overflow:hidden;text-overflow:ellipsis;margin-right:0}.win{position:absolute;top:9px;right:12px;display:flex;gap:6px}.bar-up .win{top:5px}.win svg{display:block;margin:auto;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}#barToggle svg{transition:transform .15s}.bar-up #barToggle svg{transform:rotate(180deg)}#close:hover{background:#b3402f;border-color:#b3402f;color:#fff}.bar-up header>*:not(.keep){display:none}.brand small{font-size:10.5px;font-weight:500;letter-spacing:.02em;color:var(--faint)}.brand{display:inline-flex;align-items:center;gap:8px;font-weight:700;letter-spacing:.01em;color:var(--acc);white-space:nowrap}.brand i{width:16px;height:16px;background:linear-gradient(var(--acc) 0 0) 0 0/7px 7px no-repeat,linear-gradient(var(--acc) 0 0) 9px 0/7px 10px no-repeat,linear-gradient(var(--acc) 0 0) 0 9px/7px 7px no-repeat,linear-gradient(var(--acc) 0 0) 9px 12px/7px 4px no-repeat;opacity:.9}.gr{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.brand{min-width:0}#where{flex:0 1 auto;min-width:0;max-width:min(40vw,340px);overflow:hidden;text-overflow:ellipsis;margin-left:4px;padding:4px 10px;border-radius:999px;background:var(--ctl);border:1px solid var(--line);font-size:12.5px;font-weight:500;letter-spacing:0;color:var(--text)}#where:empty{display:none}.hop{flex:none;width:26px;height:26px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:var(--text)}.hop svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}#navBack{margin-left:4px}#navBack:not([hidden])+#where{margin-left:0}.end{display:flex;align-items:center;gap:8px}.dim{color:var(--mute);font-size:12px;white-space:nowrap;margin-right:4px}.opts{display:contents}.opts>.group{order:1;margin-right:8px}.group{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.gh{font-size:10.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--faint);margin-right:4px;white-space:nowrap}#ver{cursor:pointer}#ver:hover{color:var(--acc)}.reddit #where{display:none}#feeds{flex:0 1 auto;min-width:0;max-width:min(40vw,340px);height:28px;margin-left:4px;border-radius:999px;font-size:12.5px;font-weight:500;letter-spacing:0;color:var(--text);text-overflow:ellipsis}#navBack:not([hidden])~#feeds{margin-left:0}input[type=text],select,button{height:32px;background:var(--ctl);border:1px solid var(--line);border-radius:8px;padding:0 12px;outline:none;transition:background .15s,border-color .15s,color .15s}input[type=text]{color:var(--text)}input[type=text]::placeholder{color:var(--faint)}select{appearance:none;-webkit-appearance:none;padding-right:28px;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%239a9ca3' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center}select:hover{background-color:var(--ctl-h)}option{background:var(--panel);color:var(--text)}input[type=text]:focus,select:focus-visible,button:focus-visible{border-color:var(--acc);box-shadow:0 0 0 3px rgba(233,180,76,.18)}button{cursor:pointer;white-space:nowrap}button:hover{background:var(--ctl-h)}button.primary,#mute.on,.toolbar button.on{background:var(--acc);border-color:var(--acc);color:var(--acc-ink);font-weight:600}button.primary:hover,#mute.on:hover,.toolbar button.on:hover{background:#f0c266}button.icon{width:32px;padding:0;font-size:11px;color:var(--mute)}label{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:#c9c7c1;white-space:nowrap}input[type=range],input[type=checkbox]{accent-color:var(--acc)}.chip{height:32px;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:var(--ctl);font-size:12.5px;cursor:pointer;user-select:none;transition:background .15s,border-color .15s,color .15s}.chip:hover{background:var(--ctl-h)}label.chip:has(>input[type=checkbox]){position:relative;padding-left:11px}label.chip>input[type=checkbox]{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}.chip .ic{display:inline-flex;flex:none;color:var(--mute);transition:color .15s}.chip .combo{width:46px;height:24px;box-sizing:border-box;margin:0 -8px 0 4px;padding:0 4px;text-align:center;border:1px solid rgba(0,0,0,0);border-radius:999px;background:rgba(0,0,0,.22);color:inherit;font:inherit;font-size:12px}.chip .combo::-webkit-calendar-picker-indicator{display:none !important}.chip .combo::placeholder{color:inherit;opacity:.75}.chip .combo:focus{outline:none;border-color:var(--acc)}.chip .ic b{font-size:10px;font-weight:700;letter-spacing:.05em}.chip svg{display:block;width:17px;height:17px;fill:currentColor}.chip:hover .ic,button.chip:hover{color:var(--text)}button.chip{display:inline-flex;align-items:center;justify-content:center;padding:0 10px;color:var(--mute)}label.chip:has(>input:checked) .ic{color:var(--acc)}label.chip:has(>input:checked){border-color:rgba(233,180,76,.45);background:rgba(233,180,76,.1);color:#f4e4c1}label.chip:has(>input:focus-visible){border-color:var(--acc);box-shadow:0 0 0 3px rgba(233,180,76,.18)}.chip select{height:24px;margin-right:-8px;padding:0 24px 0 9px;border-radius:999px;font-size:12px;background-color:rgba(0,0,0,.22);border-color:rgba(0,0,0,0);background-position:right 8px center}.chip #aspeed{width:62px;margin:0 -8px 0 4px;padding:0 4px;background-image:none;text-align:center;text-align-last:center}.chip #aspeed:focus-visible{border-color:var(--acc);box-shadow:none}button.chip{font-weight:500}.scroller{flex:1;overflow-y:scroll;padding:10px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#3a3d43 rgba(0,0,0,0)}.grid{position:relative}.tile{position:absolute;display:block;overflow:hidden;border-radius:8px;background:#232529;cursor:zoom-in;color:inherit;text-decoration:none;contain:strict}.tile::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05);pointer-events:none;transition:box-shadow .15s}.tile:hover::after,.tile:focus-visible::after{box-shadow:inset 0 0 0 2px rgba(233,180,76,.85)}.tile:focus-visible{outline:none}.tile img,.tile video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .35s ease,filter .2s}.tile:hover img{transform:scale(1.03)}.tile .meta{position:absolute;left:0;right:0;bottom:0;padding:44px 12px 10px;background:linear-gradient(transparent, rgba(0, 0, 0, 0.45) 40%, rgba(0, 0, 0, 0.85));font-size:12px;opacity:0;transform:translateY(4px);transition:opacity .18s,transform .18s;pointer-events:none}.tile:hover .meta,.tile:focus-visible .meta{opacity:1;transform:none}.meta b{display:block;margin-bottom:3px;font-size:13px;font-weight:600;line-height:1.3;color:#fff;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.meta span{margin-right:10px;color:rgba(255,255,255,.72)}.meta .go{pointer-events:auto;cursor:pointer}.meta .go:hover{color:var(--acc);text-decoration:underline}.cap .row a.go:hover{color:var(--acc)}.badge{position:absolute;top:8px;right:8px;padding:3px 8px;border-radius:999px;background:rgba(14,14,16,.74);color:#f3f1ec;font-size:10.5px;font-weight:700;letter-spacing:.04em;line-height:1.3}.tnav{position:absolute;top:50%;transform:translateY(-50%);width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(14,14,16,.7);color:#f3f1ec;cursor:pointer;opacity:0;transition:opacity .15s,background .15s;user-select:none}.tnav:hover{background:var(--acc);color:var(--acc-ink)}.tnav svg{width:18px;height:18px}.tprev{left:8px}.tnext{right:8px}.tile:hover .tnav{opacity:1}@media(hover: none){.tnav{opacity:.85}}.seek{position:absolute;z-index:1;left:0;right:0;bottom:0;height:18px;cursor:pointer;opacity:0;transition:opacity .15s;touch-action:none}.seek::before,.seek i{position:absolute;left:0;bottom:0;height:4px;transition:height .12s}.seek::before{content:"";right:0;background:rgba(255,255,255,.28)}.seek i{width:100%;transform:scaleX(0);transform-origin:0 0;background:var(--acc);box-shadow:0 0 6px rgba(233,180,76,.6)}.seek:hover::before,.seek:hover i{height:7px}.tile.seekable:hover .seek{opacity:1}.tile.seekable .meta{padding-bottom:16px}.blur .tile.nsfw img,.blur .tile.nsfw video{filter:blur(22px)}.blur .tile.nsfw:hover img,.blur .tile.nsfw:hover video{filter:none}.status{padding:28px;text-align:center;color:var(--mute);font-size:13px}.status.err{color:#f0907a;cursor:pointer}.status.err:hover{text-decoration:underline}.lb{--gap: 8px;position:absolute;inset:0;z-index:2;background:var(--bg);display:none;flex-direction:column;overflow:hidden;touch-action:pan-x pan-y}.amb{position:absolute;z-index:-1;inset:-12%;background:var(--amb, none) center/cover no-repeat;filter:blur(70px) saturate(1.6) brightness(0.38);pointer-events:none}.amb::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center, transparent 30%, rgba(8, 8, 10, 0.55))}.lb.open{display:flex}.app:has(.lb.open) .scroller{visibility:hidden}.stage{position:relative;flex:1;min-height:0;display:flex;padding:8px 12px 0;overflow:auto;touch-action:pan-x pan-y}.stage>img,.stage>video{margin:auto;max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;box-shadow:0 24px 70px rgba(0,0,0,.55);transform-origin:0 0}.stage.fit-width>img,.stage.fit-width>video{width:100%;height:auto;max-height:none}.stage.zoomed{overflow:visible;clip-path:inset(0 0 -100vh 0);cursor:grab;touch-action:none}.stage.zoomed.panning{cursor:grabbing}.stage.sliding{overflow:hidden}.stage>.ghost{position:absolute;margin:0;max-width:none;max-height:none;pointer-events:none}.stage>.in-next{animation:rg-in-next .28s ease-out}.stage>.in-prev{animation:rg-in-prev .28s ease-out}.stage>.out-next{animation:rg-out-next .28s ease-out forwards}.stage>.out-prev{animation:rg-out-prev .28s ease-out forwards}@keyframes rg-in-next{from{translate:60vw 0;opacity:0}}@keyframes rg-in-prev{from{translate:-60vw 0;opacity:0}}@keyframes rg-out-next{to{translate:-60vw 0;opacity:0}}@keyframes rg-out-prev{to{translate:60vw 0;opacity:0}}.stage>video{cursor:pointer;border-radius:0;box-shadow:none}.lb.vid .amb{display:none}.toolbar{position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px 12px;padding:14px 172px 10px 16px}.toolbar .group{flex-wrap:nowrap}.toolbar select,.toolbar button{height:32px;border-color:var(--line);background-color:var(--ctl)}.toolbar select{border-radius:999px;padding-left:14px}.toolbar select:hover,.toolbar button:hover{background-color:var(--ctl-h)}.toolbar .tbi{width:32px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#cfccc6}.toolbar .tbi svg,.lbclose svg{width:18px;height:18px;fill:currentColor}.toolbar .tbi.on{color:var(--acc);background:rgba(233,180,76,.14);border-color:rgba(233,180,76,.35);font-weight:400}.toolbar .tbi.on:hover{background:rgba(233,180,76,.22)}.toolbar .tbi.none,.toolbar .tbi.none:hover{opacity:.35;cursor:not-allowed;background-color:rgba(255,255,255,.04);color:#cfccc6}.volw{position:relative;display:inline-flex}#tbMute{touch-action:none}.volpop{position:absolute;z-index:6;bottom:calc(100% + 10px);left:50%;translate:-50% 0;width:38px;height:138px;padding:14px 0;box-sizing:border-box;display:flex;justify-content:center;border-radius:999px;background:var(--panel);border:1px solid var(--line);box-shadow:0 10px 30px rgba(0,0,0,.5);touch-action:none;cursor:ns-resize}.vtrack{position:relative;width:6px;height:100%;border-radius:3px;background:rgba(255,255,255,.16)}.vfill{position:absolute;left:0;right:0;bottom:0;height:var(--vol, 100%);border-radius:3px;background:var(--acc)}.vfill::after{content:"";position:absolute;left:50%;top:0;width:14px;height:14px;translate:-50% -50%;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.5)}.vc{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:8px;box-sizing:border-box;width:min(720px,100% - 24px);margin:var(--gap) auto;padding:4px 6px;border-radius:999px;background:var(--panel);border:1px solid var(--line);box-shadow:0 10px 30px rgba(0,0,0,.4)}.vc .tbi{flex:none;width:34px;height:34px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border-color:rgba(0,0,0,0);background:rgba(0,0,0,0);color:#f3f1ec}.vc .tbi:hover{background:var(--ctl-h)}.vc .tbi.none,.vc .tbi.none:hover{opacity:.35;cursor:not-allowed;background:rgba(0,0,0,0)}.vc .tbi svg{width:18px;height:18px;fill:currentColor}.vt{flex:none;min-width:36px;text-align:center;font-size:12px;font-variant-numeric:tabular-nums;color:var(--mute)}.vseek{position:relative;flex:1;min-width:40px;height:26px;cursor:pointer;touch-action:none}.vseek::before,.vseek i{content:"";position:absolute;left:0;top:50%;height:5px;margin-top:-2.5px;border-radius:3px}.vseek::before{right:0;background:rgba(255,255,255,.16)}.vbuf,.vpos{width:100%;transform-origin:0 50%;transform:scaleX(0)}.vbuf{background:rgba(255,255,255,.22)}.vpos{background:var(--acc)}.vseek .vknob{left:-7px;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.5);will-change:transform}.vc.wait .vseek::before{background:linear-gradient(90deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.38), rgba(255, 255, 255, 0.12)) 0 0/200% 100%;animation:wg-wait 1s linear infinite}@keyframes wg-wait{to{background-position:-200% 0}}#tbMute svg,#mute svg{width:24px;height:24px}#tbMute.on{color:var(--acc)}.toolbar .lbclose{position:absolute;top:14px;right:16px;display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:0 16px 0 13px;font-weight:600}.lbclose svg{width:15px;height:15px}.cap{flex:1 1 260px;min-width:0;text-align:left;font-size:12.5px;color:var(--mute);overflow:hidden}.cap a{color:var(--text);text-decoration:none}.cap>a{font-size:16px;font-weight:650;line-height:1.35;text-shadow:0 1px 8px rgba(0,0,0,.5)}.cap a:hover{text-decoration:underline}.cap>a,.cap .row{display:block;width:fit-content;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cap .row{margin-top:3px}.cap .row>*{color:var(--mute);font-weight:400}.cap .row>*+*::before{content:"·";display:inline-block;margin:0 8px;color:#4c4f55}.nav{flex:none;width:34px;height:34px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(0,0,0,0);background:rgba(0,0,0,0);color:#f3f1ec;cursor:pointer}.vc .nav svg{width:20px;height:20px}#vcInfo{flex:1;min-width:0;color:var(--text)}.lb.vid #vcInfo{display:none}.nav svg,.tnav svg{display:block;width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.prev svg,.tprev svg{transform:scaleX(-1)}.nav:hover{background:var(--ctl-h)}.nav.step{color:var(--acc)}.nav.end,.nav.end:hover{opacity:.25;background:rgba(0,0,0,0);cursor:default}.toolbar,.cap,.nav{transition:opacity .25s,background .15s}.lb.idle{cursor:none}.lb.idle .toolbar,.lb.idle .postbar,.lb.idle .vc,.lb.idle .cap,.lb.idle .nav{opacity:0;pointer-events:none}.sep{width:1px;height:22px;align-self:center;background:var(--line)}.postbar{position:relative;z-index:2;display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:4px;width:fit-content;max-width:calc(100% - 24px);margin:0 auto var(--gap);padding:5px;border-radius:999px;background:var(--panel);border:1px solid var(--line);box-shadow:0 10px 30px rgba(0,0,0,.4);transition:opacity .25s}.acts,.menu{display:flex;align-items:center;flex-wrap:wrap;gap:2px}.menu{padding-left:6px;margin-left:2px;border-left:1px solid rgba(255,255,255,.1)}.menu .pa{width:36px;padding:0;justify-content:center}.menu .pa .t{display:none}.pa{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 13px;border-radius:999px;background:rgba(0,0,0,0);border:1px solid rgba(0,0,0,0);color:#b4b6bc;transition:background .15s,color .15s,border-color .15s}.pa:hover,.pa:focus-visible{color:var(--text);background:var(--ctl-h)}.pa svg{width:16px;height:16px;display:block;fill:currentColor}.pa .t{white-space:nowrap;font-size:12.5px}.pa.on{color:var(--acc);border-color:rgba(233,180,76,.35);background:rgba(233,180,76,.1)}.pa.down.on{color:#7fb2f0;border-color:rgba(127,178,240,.35);background:rgba(127,178,240,.1)}.pa.busy{opacity:.6}.votes{display:inline-flex;align-items:center;margin-right:2px;border-radius:999px;background:var(--ctl)}.votes .pa{padding:0 10px;border:0}.votes .pa .t{display:none}.votes .pa.on{background:rgba(0,0,0,0)}.score{min-width:34px;padding:0 2px;text-align:center;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--text);cursor:default}.score.up{color:var(--acc)}.score.down{color:#7fb2f0}.awards{display:inline-flex;align-items:center;gap:3px;vertical-align:middle}.awards img{width:16px;height:16px;object-fit:contain}.awards span{margin-left:2px;font-size:11.5px;color:#e8c77a}.meta .awards{margin-top:4px}.tile .meta .awards img{position:static;width:14px;height:14px;transform:none;filter:none;transition:none}.meta .awards span{margin:0 0 0 2px}.lb.cmt{padding-right:min(440px,42vw)}.cmts{position:absolute;z-index:3;top:0;right:0;bottom:0;width:min(440px,42vw);display:flex;flex-direction:column;background:var(--panel);border-left:1px solid #2b2d32;box-shadow:-12px 0 40px rgba(0,0,0,.45);animation:rg-drawer .22s ease-out}@keyframes rg-drawer{from{translate:40px 0;opacity:0}}.cmh{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #2b2d32}.cmh b{flex:1;font-size:14px}.cmh a{color:var(--mute);font-size:12.5px;text-decoration:none;white-space:nowrap}.cmh a:hover{color:var(--acc)}.cml{flex:1;overflow-y:auto;padding:6px 14px 24px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#3a3d43 rgba(0,0,0,0)}.cnote{padding:24px 4px;color:var(--mute);font-size:13px;text-align:center}.cnote.err{color:#f0907a;cursor:pointer}.cm{margin-top:12px;font-size:13.5px;line-height:1.5}.ckids{margin:2px 0 0 4px;padding-left:12px;border-left:2px solid #2e3035}.ckids:hover{border-left-color:#3d4047}.chd{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:12px;color:var(--faint);cursor:pointer;user-select:none}.cau{color:#cfccc6;font-weight:600;text-decoration:none}.cau:hover{color:var(--acc)}.cau.op{color:var(--acc)}.cau.op::after{content:" OP";font-size:10px;font-weight:700}.chd .pin{color:#7fd08a}.cbd{margin-top:3px;color:#dedbd5;overflow-wrap:anywhere}.cbd p{margin:0 0 6px}.cbd a{color:#e9c27a}.cbd blockquote{margin:4px 0;padding-left:10px;border-left:3px solid #44474e;color:var(--mute)}.cbd code{padding:1px 4px;border-radius:4px;background:#2a2c31;font-size:12.5px}.cbd pre{overflow-x:auto;padding:8px;border-radius:6px;background:#26282d}.cbd pre code{padding:0;background:none}.cbd ul,.cbd ol{margin:0 0 6px;padding-left:22px}.cbd table{border-collapse:collapse;margin:4px 0}.cbd th,.cbd td{border:1px solid #393c42;padding:3px 6px}.cm.folded>.cbd,.cm.folded>.ckids{display:none}.cm.folded>.chd::before{content:"+";color:var(--acc);font-weight:700}.cmore{display:inline-block;margin-top:8px;font-size:12px;color:#e9c27a;text-decoration:none}.cmore:hover{text-decoration:underline}.panel{position:absolute;top:64px;left:50%;transform:translateX(-50%);z-index:5;display:grid;gap:10px;width:min(360px,100% - 32px);padding:16px;background:var(--panel);border:1px solid var(--line);border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.6);transition:opacity .25s}.panel .head{font-size:13px;font-weight:600;color:var(--text)}.panel .buttons{display:flex;gap:8px;justify-content:flex-end;margin-top:2px}#reportSend{background:#d9634c;border-color:#d9634c;color:#fff;font-weight:600}.lb.idle .panel{opacity:0;pointer-events:none}.toast{position:absolute;z-index:9;left:50%;bottom:80px;transform:translate(-50%, 6px);background:rgba(31,32,36,.96);border:1px solid var(--line);border-radius:999px;padding:9px 18px;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}.toast.show{opacity:1;transform:translate(-50%, 0)}@media(max-width: 700px){header{padding:8px 10px;gap:8px}.brand{flex:1 1 100%;min-height:32px;box-sizing:border-box;padding-right:82px}.bar-up header{padding-right:86px}.bar-up .brand{flex:0 0 auto;min-height:0;font-size:0;gap:0;padding-right:0}.bar-up .brand small,.bar-up #count{display:none}#where{max-width:none;flex:0 1 auto}.win{top:8px;right:8px}.bar-up .win{top:5px}.end{margin-left:0}.opts{display:flex;flex-wrap:wrap;align-items:center;flex-basis:100%;padding-top:10px;border-top:1px solid #2b2d32;gap:8px 14px}.opts>.group{margin-right:0}.scroller{padding:6px}.stage{padding:4px 8px 0}.vc{gap:3px}.vt{min-width:30px}.vc.four .nav,.vc.four .tbi{width:30px}.vc .vt.vo{display:flex;align-items:flex-end;width:0;min-width:0;height:34px;margin:-4px 0;overflow:visible;white-space:nowrap;font-size:10px;line-height:1;pointer-events:none}#vcNow{justify-content:flex-start}#vcDur{justify-content:flex-end}.pa .t{display:none}.pa{width:36px;padding:0;justify-content:center}.votes .pa{width:auto;padding:0 10px}.toolbar .lbclose span{display:none}.toolbar .lbclose{width:34px;padding:0;justify-content:center}.toolbar{padding-right:16px}.toolbar:has(.cap[hidden]){padding-right:60px}.cap{padding-right:44px;box-sizing:border-box}.lb{--gap: 5px}.postbar{border-radius:22px}.menu{border-left:0;padding-left:0;margin-left:0}.lb.cmt{padding-right:0}.lb.cmt .next{right:6px}.cmts{width:100%}}`;

  // src/ui/app.html
  var app_default = '\n<button class="fab" title="Open gallery (Alt+G). Drag to move it." aria-label="Gallery"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="6" height="8" rx="1.3"/><rect x="9" y="1" width="6" height="5" rx="1.3"/><rect x="1" y="11" width="6" height="4" rx="1.3"/><rect x="9" y="8" width="6" height="7" rx="1.3"/></svg><span class="fl">Gallery</span><span class="fu" hidden></span></button>\n<div class="app">\n  <header>\n    <span class="brand keep"><i></i>Gallery<small id="ver"></small><button id="navBack" class="hop" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg></button><span id="where"></span><select id="feeds" class="rd" title="This page. Pick one of your saved feeds to go to it." aria-label="This page, and your saved feeds"></select><button id="navFwd" class="hop" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg></button></span>\n    <div class="end keep">\n      <span id="count" class="dim"></span>\n      <button id="update" class="primary" title="A newer version is available. Opens it so your userscript manager can install it." hidden></button>\n    </div>\n    <div class="win keep">\n      <button id="barToggle" class="icon" aria-expanded="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15.5 12 8.5l7 7"/></svg></button>\n      <button id="close" class="icon" title="Exit gallery view and go back to the page (Esc)" aria-label="Exit gallery"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>\n    </div>\n    <div class="opts">\n      <div class="group rd">\n        <span class="gh">Feeds</span>\n        <button id="saveFeed" class="chip" title="Save this page as a feed" aria-label="Save this page as a feed"></button>\n        <button id="delFeed" class="chip" title="Delete the selected saved feed" aria-label="Delete the selected saved feed"></button>\n        <button id="refresh" class="chip" title="Reload the page (shift-click to fetch the listing again without reloading)" aria-label="Reload"></button>\n      </div>\n      <div class="group">\n        <span class="gh rd">Order</span>\n        <select id="sort" class="rd" title="Order of the posts">\n          <option value="">hot</option><option>hot</option><option>new</option>\n          <option>top</option><option>rising</option><option>controversial</option>\n        </select>\n        <select id="time" class="rd" title="Time range" hidden>\n          <option value="hour">past hour</option><option value="day">past day</option>\n          <option value="week">past week</option><option value="month">past month</option>\n          <option value="year">past year</option><option value="all">all time</option>\n        </select>\n        <span class="gh">Type</span>\n        <select id="filter" title="Media type">\n          <option value="all">all media</option><option value="videos">videos</option>\n          <option value="animated">animated</option><option value="gifs">gifs</option><option value="pictures">pictures</option>\n        </select>\n      </div>\n      <div class="group">\n        <span class="gh">Grid</span>\n        <label class="chip" title="Number of columns"><select id="cols" aria-label="Number of columns"></select></label>\n        <label class="chip" hidden title="Widen landscape items: let wide pictures span two columns"><input id="wide" type="checkbox" aria-label="Widen landscape items"></label>\n        <label class="chip rd" title="NSFW posts: lit = shown as they are, unlit = blurred until you point at them"><input id="nsfw" type="checkbox" aria-label="Show NSFW posts unblurred"></label>\n        <label class="chip rd" hidden title="Link previews: include link posts that only have a preview picture"><input id="prev" type="checkbox" aria-label="Link previews"></label>\n      </div>\n      <div class="group">\n        <span class="gh">Playback</span>\n        <button id="mute" class="chip" aria-pressed="false"></button>\n        <label class="chip" title="Autoplay all: play every video and GIF on screen at once"><input id="autoall" type="checkbox" aria-label="Autoplay all videos"></label>\n      </div>\n      <div class="group">\n        <span class="gh">Auto-play</span>\n        <label class="chip" title="Gallery autoplay: step through the pictures of multi-image posts, at the chosen pace (click to turn it on or off)"><input id="gauto" type="checkbox" aria-label="Gallery autoplay"><input id="gms" class="combo" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" list="gmsList" aria-label="Seconds between pictures" title="Seconds between pictures: pick one or type a number"><datalist id="gmsList"></datalist></label>\n        <label class="chip" title="Autoscroll: move down the grid by itself, at the chosen speed"><input id="ascroll" type="checkbox" aria-label="Autoscroll">\n          <select id="aspeed" aria-label="Scrolling speed">\n            <option value="25">slow</option><option value="60">medium</option>\n            <option value="120">fast</option><option value="240">faster</option>\n          </select>\n        </label>\n      </div>\n    </div>\n  </header>\n  <div class="scroller"><div class="grid"></div><div class="status"></div></div>\n  <div class="lb">\n    <div class="amb"></div>\n    <div class="toolbar">\n      <div class="cap"></div>\n      <div class="group vo">\n        <select id="tbSpeed" title="Video playback speed">\n          <option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1">1×</option>\n          <option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option>\n        </select>\n        <button id="tbLoop" class="tbi"></button>\n      </div>\n      <span class="sep vo"></span>\n      <div class="group">\n        <button id="tbFit" class="tbi"></button>\n        <button id="tbCaption" class="tbi" title="Show or hide the details (title, subreddit, age)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.6v.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>\n        <button id="lbRefresh" class="tbi" title="Reload the page (shift-click to fetch the listing again without reloading)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 11-2.3-5.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>\n      </div>\n      <button class="lbclose" title="Back to the grid (Esc)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg><span>Back to grid</span></button>\n    </div>\n    <div class="panel" id="reportBox" hidden>\n      <div class="head">Report this post to the moderators</div>\n      <select id="reportReason"></select>\n      <input id="reportText" type="text" placeholder="More detail (optional)" spellcheck="false">\n      <div class="buttons"><button id="reportCancel">Cancel</button><button id="reportSend">Send report</button></div>\n    </div>\n    <div class="stage"></div>\n    <div class="vc">\n      <button class="nav prev jump"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5l7 7-7 7M12 5l7 7-7 7"/></svg></button>\n      <button class="nav prev step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg></button>\n      <button id="vcPlay" class="tbi vo"></button>\n      <span id="vcNow" class="vt vo">0:00</span>\n      <span id="vcInfo" class="vt"></span>\n      <div class="vseek vo" role="slider" aria-label="Position in the video"><i class="vbuf"></i><i class="vpos"></i><i class="vknob"></i></div>\n      <span id="vcDur" class="vt vo">0:00</span>\n      <span class="volw vo"><button id="tbMute" class="tbi" title="Mute or unmute (M)"></button><div class="volpop" hidden><div class="vtrack"><div class="vfill"></div></div></div></span>\n      <button id="vcFull" class="tbi" title="Fullscreen (F)"></button>\n      <button class="nav next step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg></button>\n      <button class="nav next jump"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5l7 7-7 7M12 5l7 7-7 7"/></svg></button>\n    </div>\n    <div class="postbar rd"><span class="acts"></span><span class="menu"></span></div>\n    <aside class="cmts rd" id="cmts" hidden>\n      <div class="cmh">\n        <b id="cmTitle">Comments</b>\n        <select id="cmSort" title="Comment order">\n          <option value="confidence">best</option><option value="top">top</option><option value="new">new</option>\n          <option value="controversial">controversial</option><option value="old">old</option><option value="qa">Q&amp;A</option>\n        </select>\n        <a id="cmOpen" target="_blank" rel="noopener noreferrer" title="Open the thread on Reddit">Reddit ↗</a>\n        <button id="cmClose" class="icon" title="Close comments (C or Esc)">✕</button>\n      </div>\n      <div class="cml" id="cmList"></div>\n    </aside>\n  </div>\n  <div class="toast"></div>\n</div>';

  // src/ui/buildDom.ts
  function buildDom() {
    dom.host = document.createElement("div");
    dom.host.id = "wg-host";
    dom.root = dom.host.attachShadow({ mode: "open" });
    setHTML(dom.root, app_default);
    dom.styleEl = document.createElement("style");
    dom.styleEl.textContent = main_default;
    dom.root.prepend(dom.styleEl);
    document.documentElement.append(dom.host);
    if (getComputedStyle(dom.root.querySelector(".fab")).position !== "fixed") {
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(main_default);
        dom.root.adoptedStyleSheets = [sheet];
        dom.styleEl.remove();
      } catch {
      }
    }
  }

  // src/ui/collectDom.ts
  function collectDom() {
    dom.fab = $(".fab");
    dom.app = $(".app");
    dom.scroller = $(".scroller");
    dom.grid = $(".grid");
    dom.statusEl = $(".status");
    dom.lb = $(".lb");
    dom.stage = $(".stage");
    dom.cap = $(".cap");
    dom.colsSel = $("#cols");
    dom.volPop = $(".volpop");
    dom.tbMute = $("#tbMute");
    dom.gmsSel = $("#gms");
    dom.tb = $(".toolbar");
    dom.vc = $(".vc");
    dom.vseek = $(".vseek");
    dom.vcPlay = $("#vcPlay");
    dom.vcNow = $("#vcNow");
    dom.vcDur = $("#vcDur");
    dom.vpos = $(".vpos");
    dom.vbuf = $(".vbuf");
    dom.vknob = $(".vknob");
    dom.actsEl = $(".acts");
    dom.menuEl = $(".menu");
    dom.postbar = $(".postbar");
    dom.toastEl = $(".toast");
    dom.reportBox = $("#reportBox");
    dom.cmtBox = $("#cmts");
    dom.cmtList = $("#cmList");
    dom.reasonSel = $("#reportReason");
  }

  // src/main.ts
  function main() {
    buildDom();
    collectDom();
    initTiles();
    initOptions();
    initOptionIcons();
    initSound();
    initPlayback();
    initAutoscroll();
    initHeaderButtons();
    initFab();
    initGridEvents();
    initLightbox();
    initToolbar();
    initVideoBar();
    initZoom();
    initTouch();
    initKeys();
    initComments();
    initReport();
    st.site = pickSite();
    dom.app.classList.add(st.site.cls);
    renderFeeds();
    applyFit();
    renderToolbar();
    renderActions();
    restartGalleryTimer();
    $("#update").onclick = openUpdate;
    $("#ver").textContent = "v" + VERSION;
    $("#ver").title = "Check for a newer version now";
    $("#ver").onclick = () => checkUpdate(true);
    $(".brand").title = ABOUT;
    if (newerThan(store.get("newVersion", ""), VERSION)) offerUpdate(store.get("newVersion", ""));
    checkUpdate();
    if (location.hash === HANDOFF) {
      tabPages.add(pageKey());
      try {
        history.replaceState(history.state, "", location.pathname + location.search);
      } catch {
      }
    }
    st.lastHref = location.href;
    st.lastKey = pageKey();
    navWatchStart();
    addEventListener("popstate", () => {
      if (dom.app.classList.contains("open") && !onGuard() && pageKey() === st.guardKey) pushGuard();
      else navCheck();
    });
    st.site.start();
    if (wantGallery()) openGallery(true);
    return { toggle, checkUpdate, syncFab };
  }

  // src/startup/start.ts
  function start() {
    return st.gallery || (st.gallery = main());
  }

  // src/startup/boot.ts
  function boot() {
    if (REDDIT) {
      start();
      return;
    }
    let justOn = false;
    try {
      justOn = sessionStorage.getItem(JUST_ON) === "1";
      sessionStorage.removeItem(JUST_ON);
    } catch {
    }
    menu("Show / hide the Gallery button on this site", () => {
      const list = store.get("fabOff", []).filter((h) => h !== location.host);
      if (!fabOff()) list.push(location.host);
      store.set("fabOff", list);
      st.gallery?.syncFab();
    });
    if (!document.body || !/html/i.test(document.contentType || "html")) return;
    if (pageMem.has(memKey()) || justOn) {
      start();
      return;
    }
    document.addEventListener("keydown", (e) => {
      if (st.gallery || !(e.altKey && e.code === "KeyG")) return;
      e.preventDefault();
      start().toggle();
    }, true);
    const look = () => {
      if (st.gallery || fabOff()) return;
      const found = scan(document, location.href, true);
      if (found.top >= 6 && pickGrid(found).length >= 8) start();
    };
    if (window.requestIdleCallback) requestIdleCallback(look, { timeout: 2e3 });
    else setTimeout(look, 0);
    setTimeout(look, 4e3);
    addEventListener("popstate", () => setTimeout(look, 1500));
  }

  // src/startup/settingsPanel.ts
  function settingsPanel() {
    if (document.getElementById("wg-settings")) return;
    const mk = (tag, css, text) => {
      const n = document.createElement(tag);
      n.style.cssText = css;
      if (text) n.textContent = text;
      return n;
    };
    const host = mk("div", "all:initial;position:fixed;inset:0;z-index:2147483647");
    host.id = "wg-settings";
    const root = host.attachShadow({ mode: "open" });
    const back = mk("div", "position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:14px/1.45 system-ui,sans-serif");
    const box = mk("div", "background:#1b1c1f;color:#f3f1ec;border:1px solid #33353b;border-radius:12px;padding:18px 20px;width:min(360px,calc(100vw - 32px));box-shadow:0 12px 40px rgba(0,0,0,.5)");
    const BTN = "display:block;width:100%;margin-top:10px;padding:9px 12px;border-radius:8px;border:1px solid #3a3d44;background:#26282d;color:inherit;font:inherit;cursor:pointer";
    const note = mk("div", "margin-top:12px;min-height:1.45em;color:#b9b6ae");
    const out = mk("button", BTN, "Export settings to a file"), inp = mk("button", BTN, "Import settings from a file…"), done = mk("button", BTN, "Close");
    const close = () => host.remove();
    out.onclick = () => {
      const settings = {};
      for (const k of SAVED) {
        const v = store.get(k, void 0);
        if (v !== void 0) settings[k] = v;
      }
      const info = typeof GM_info !== "undefined" ? GM_info : {};
      const file = { app: "Web Gallery View", version: info.script?.version || "", exported: (/* @__PURE__ */ new Date()).toISOString(), settings };
      const a = mk("a", "display:none");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: "application/json" }));
      a.download = `web-gallery-view-settings-${file.exported.slice(0, 10)}.json`;
      root.append(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1e4);
      note.textContent = `Exported ${Object.keys(settings).length} settings.`;
    };
    inp.onclick = () => {
      const pick = mk("input", "display:none");
      pick.type = "file";
      pick.accept = ".json,application/json";
      pick.onchange = async () => {
        try {
          const file = JSON.parse(await pick.files[0].text());
          const s = file?.settings;
          if (file?.app !== "Web Gallery View" || !s || typeof s !== "object" || Array.isArray(s)) throw new Error("not a settings file");
          const keys = SAVED.filter((k) => k in s && s[k] !== null && typeof s[k] === typeof (k in cfg ? cfg[k] : s[k]));
          if (!keys.length) throw new Error("no settings in it");
          for (const k of keys) store.set(k, s[k]);
          note.textContent = `Imported ${keys.length} settings. Reloading…`;
          setTimeout(() => location.reload(), 900);
        } catch (e) {
          note.textContent = "Could not import that file: " + (e.message || e);
        }
      };
      root.append(pick);
      pick.click();
    };
    done.onclick = close;
    back.onclick = (e) => {
      if (e.target === back) close();
    };
    box.append(
      mk("div", "font-weight:600;font-size:16px", "Web Gallery View settings"),
      mk("div", "margin-top:4px;color:#b9b6ae", "Options, saved feeds, enabled sites and remembered gallery pages. Importing replaces the settings found in the file."),
      out,
      inp,
      done,
      note
    );
    back.append(box);
    root.append(back);
    document.documentElement.append(host);
  }

  // src/startup/startUp.ts
  function startUp() {
    if (document.getElementById("wg-host") || document.getElementById("rg-host")) return;
    if (store.get("sites", null) === null) {
      const on = {};
      for (const k of store.get("galleryPages", [])) {
        const h = String(k).split("/")[0].replace(/:\d+$/, "").replace(/^www\./i, "").toLowerCase();
        if (h.includes(".")) on[h] = true;
      }
      store.set("sites", on);
    }
    const enabled = siteOn();
    if (enabled) {
      menu("Open gallery (Alt+G)", () => start().toggle());
      menu("Check for an update now", () => start().checkUpdate(true));
    }
    menu(`${enabled ? "Disable" : "Enable"} on ${SITE}`, () => {
      store.set("sites", { ...store.get("sites", {}), [SITE]: !enabled });
      try {
        if (enabled) sessionStorage.removeItem(JUST_ON);
        else sessionStorage.setItem(JUST_ON, "1");
      } catch {
      }
      location.reload();
    });
    menu("Export / import settings", settingsPanel);
    menu(`Version ${VERSION}`, () => alert(`${ABOUT}
${HOME_URL}`));
    if (!enabled) return;
    if (!document.hidden) boot();
    else {
      const shown = () => {
        if (document.hidden) return;
        document.removeEventListener("visibilitychange", shown);
        if (!st.gallery) boot();
      };
      document.addEventListener("visibilitychange", shown);
    }
  }

  // src/WebGalleryView.user.ts
  startUp();
})();
