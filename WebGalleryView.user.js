// ==UserScript==
// @name         Web Gallery View
// @namespace    https://violentmonkey.github.io/
// @version      3.10.0
// @description  This copy has been replaced. It only helps you move to the new Web Gallery View (dist/WebGalleryView.user.js, versions 0.1.x).
// @homepageURL  https://github.com/realteamnet/RedditGallery
// @downloadURL  https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js
// @updateURL    https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js
// @match        *://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

// Placeholder, written by hand (not built from src/). Web Gallery View is now built from
// TypeScript into dist/WebGalleryView.user.js and counts its versions from 0.1.1. A
// userscript manager never installs a lower version over a higher one by itself, and the
// new script has its own @namespace, so it is a separate script with its own settings.
// This file is what the old address serves: it offers the new script and a settings
// file to take along, and nothing else. Remove it once the new one is installed.
(() => {
  'use strict';

  const NEW_URL = 'https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js';
  const ASK_EVERY = 12 * 60 * 60 * 1000;
  // What the old script kept, in the form the new one's "Export / import settings" reads.
  const SAVED = ['columns', 'blurNsfw', 'filter', 'fit', 'speed', 'loop', 'caption', 'wide', 'previews', 'muted',
    'autoplayAll', 'galleryAuto', 'galleryMs', 'barUp', 'autoScroll', 'scrollSpeed', 'volume', 'feeds', 'cmtSort',
    'galleryPages', 'fabPos', 'sites', 'fabOff'];

  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined ? d : v; } catch { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch { /* ignore */ } };
  const menu = (label, fn) => { try { GM_registerMenuCommand(label, fn); } catch { /* no menu here */ } };

  const install = () => { set('moveAsked', Date.now()); location.assign(NEW_URL); };

  function exportSettings() {
    const settings = {};
    for (const k of SAVED) { const v = get(k); if (v !== undefined) settings[k] = v; }
    const file = { app: 'Web Gallery View', version: '3.10.0', exported: new Date().toISOString(), settings };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
    a.download = 'web-gallery-view-settings.json';
    document.documentElement.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  // Styles are set through the CSSOM and there is no HTML string, so a strict CSP does not get in the way.
  function notice() {
    if (document.getElementById('wg-moved')) return;
    const mk = (tag, css, text) => { const n = document.createElement(tag); n.style.cssText = css; if (text) n.textContent = text; return n; };
    const host = mk('div', 'all:initial;position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483647');
    host.id = 'wg-moved';
    const root = host.attachShadow({ mode: 'open' });
    const box = mk('div', 'box-sizing:border-box;width:min(460px,calc(100vw - 24px));background:#1f2024;color:#ece9e3;border:1px solid #393c42;border-radius:12px;padding:14px 16px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5)');
    const btn = (text, primary) => mk('button', `font:inherit;cursor:pointer;height:32px;padding:0 12px;border-radius:8px;border:1px solid ${primary ? '#e9b44c' : '#393c42'};background:${primary ? '#e9b44c' : '#2a2c31'};color:${primary ? '#1c1d20' : '#ece9e3'}`, text);
    const row = mk('div', 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px');
    const go = btn('Install the new version', true), save = btn('Export settings'), later = btn('Later');
    go.onclick = install;
    save.onclick = exportSettings;
    later.onclick = () => { set('moveAsked', Date.now()); host.remove(); };
    row.append(go, save, later);
    box.append(
      mk('div', 'font-weight:600;margin-bottom:6px', 'Web Gallery View has moved'),
      mk('div', 'color:#9a9ca3', 'This copy no longer shows the gallery. The new version installs as a separate script: '
        + 'export your settings here first, install it, import the settings from its menu, then remove this old copy '
        + '(version 3.10.0) in your userscript manager.'),
      row,
    );
    root.append(box);
    document.documentElement.append(host);
  }

  menu('Install the new Web Gallery View', install);
  menu('Export settings (to import in the new version)', exportSettings);
  menu('Version 3.10.0 (replaced: see the notice)', notice);

  // Only where the old script was in use, and not on every page load.
  const host = location.hostname.replace(/^www\./i, '').toLowerCase();
  const reddit = /(^|\.)reddit\.com$/i.test(location.hostname);
  const sites = get('sites', {}) || {};
  const used = reddit ? sites['reddit.com'] !== false : sites[host] === true;
  if (!used || Date.now() - get('moveAsked', 0) < ASK_EVERY) return;
  if (document.hidden) {
    const shown = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', shown); notice(); };
    document.addEventListener('visibilitychange', shown);
  } else notice();
})();
