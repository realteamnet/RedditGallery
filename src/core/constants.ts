import { cfg } from './cfg';

export const REDDIT = /(^|\.)reddit\.com$/i.test(location.hostname);

// What "Export settings" writes and "Import settings" accepts. Short-lived values
// (update check, Redgifs token) are left out on purpose.
export const SAVED = [...Object.keys(cfg), 'galleryPages', 'fabPos', 'sites', 'fabOff'];

// Sites. The script does nothing on a site until it is switched on there
// (the script manager's menu). Reddit is on unless it was switched off.
export const SITE = REDDIT ? 'reddit.com' : location.hostname.replace(/^www\./i, '').toLowerCase();

export const JUST_ON = 'wg:just-on';   // sessionStorage: the site was switched on a moment ago

// Per-tab memory of which pages are in gallery mode.
// Uses sessionStorage only: it is private to this tab, is copied into tabs
// opened from it, and disappears when the tab closes. Nothing is written to
// the persistent (GM_setValue) settings.
export const HANDOFF = '#rg-gallery';   // marker on links opened in a new tab from the gallery

export const IGNORED_PARAMS = /^(rdt|utm_.+|ref|ref_source|ref_campaign|share_id|correlation_id|context|\$deep_link)$/i;
