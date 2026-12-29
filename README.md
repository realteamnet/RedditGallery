# Web Gallery View

A userscript that turns a page's pictures, GIFs and videos into a masonry media gallery
with infinite scroll and a lightbox.

- **Any site** with a grid of media that you switch it on for: best effort, read straight
  from the page.
- **Reddit**: full support — any listing (subreddit, user, search, multireddit, front
  page), sorting, saved feeds, votes, comments.

[![Install Web Gallery View](https://img.shields.io/badge/Install-WebGalleryView.user.js-2ea44f?style=for-the-badge&logo=greasyfork&logoColor=white)](https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js)

One click installs it if a userscript manager (Violentmonkey, Tampermonkey,
Greasemonkey) is loaded.

## The files

| File | What it is |
| --- | --- |
| [dist/WebGalleryView.user.js](https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js) | **Install this.** The gallery, built from the TypeScript in `src/`. Versions count from 0.1.1. |
| `WebGalleryView.user.js`, `RedditGallery.user.js` (top folder) | Not the gallery any more. Both are the same file: a header at version 3.10.0 with no code, served at the old install addresses, whose download address is the script above. |
| `src/` | The source: TypeScript, one function per file, styles as SCSS. |

The script is an ordinary userscript. Your userscript manager updates it on its own
schedule, and the script marks its Gallery button when this repository has a newer version.

### Coming from 3.9 or earlier

The new script is a separate script for your userscript manager (it has its own
`@namespace`, and its version numbers start again at 0.1), so a manager does not move to
it by itself and it starts with fresh settings:

1. In the old script (3.9.10 or earlier), open **Export / import settings** from the
   manager menu and export your settings, before the old script updates to 3.10.0
   (that version has no code).
2. Install the new script from the link above.
3. In the new script: manager menu, **Export / import settings**, import the file.
4. Remove the old script in your manager.

The Reddit-only edition has ended. The new script does the same on Reddit; it does
nothing on another site until you switch it on there.

## Install

1. Install Violentmonkey for your browser:
   - [Firefox](https://addons.mozilla.org/firefox/addon/violentmonkey/)
   - [Edge](https://microsoftedge.microsoft.com/addons/detail/eeagobfjdenkkddmbclomhiblgggliao)
   - [Chrome](https://chrome.google.com/webstore/detail/violent-monkey/jinjaccalgkegednnccohejagnlnfdag)
     (also Brave, Vivaldi, Opera and other Chromium browsers)
   - [Other browsers and beta versions](https://violentmonkey.github.io/get-it/)

   Tampermonkey and Greasemonkey should also work.
2. Click **[Install Web Gallery View](https://raw.githubusercontent.com/realteamnet/RedditGallery/main/dist/WebGalleryView.user.js)**: the manager opens its install page.
3. Confirm.

## Use

- Click the **Gallery** button docked at the top centre of the page, or press **Alt+G**.
  The button is a small tab with an icon; it opens out to its full size when you point at
  it. Drag it along the top edge, or off it to anywhere on the page; it stays where you
  put it. Drag it back to the top to dock it again.
- **Reddit is switched on from the start. Every other site is off** until you choose
  **Enable on (site)** in the userscript manager's menu for this script (the page
  reloads). **Disable on (site)** in the same menu switches a site off again, Reddit
  included. On a site that is off the script does nothing at all.
- On Reddit the button is on every page. On other enabled sites it appears by itself on
  pages where a grid of media is found, and the userscript menu can hide it for a site.
- **Export / import settings** in the same menu saves your options, saved feeds, enabled
  sites and remembered gallery pages to a .json file, and reads such a file back in, for
  moving to another browser or computer.
- The **×** at the top right (or Esc) leaves the gallery and returns to the page where
  you left off. The arrow next to it hides or shows the options; so does a double click
  on the bar. Hidden, the bar is a single line with the title, the page, the item count
  and those two buttons. The options are grouped: Feeds, Order and Type (order, time range,
  media type), Grid, Playback, Auto-play.
- The title bar shows which page the gallery is for, kept short: `r/pics`,
  `u/name/m/feed`, "front page", or on other sites the domain and the last part of the
  address. Hover it for the full address.
- Clicking a subreddit or user (r/…, u/…) in a tile or in the caption, or picking a
  saved feed, goes to that page and opens it as a gallery straight away, for this tab
  only. Small back and forward arrows beside the page name in the title bar walk through
  the gallery pages you visited; on a touch screen, swipe in from the left or right
  edge of the grid (in the expanded view that swipe steps to the previous or next item). Ctrl / shift click opens the page in a new tab.
- The options are icons; hover one to see what it does. They are grouped as Grid,
  Playback, Auto-play (gallery autoplay with its pace in one chip, autoscroll) and, on Reddit, Feeds
  (your saved feeds, save, delete, reload).
- The version is shown next to "Gallery" in the header and in the userscript menu. Click
  it in the header to check for a newer version right away; a short message says what
  was found.
- The browser's Back button does not leave gallery view; exit the gallery first.
- Only what is on screen runs: a tile with no pixel on screen plays no video and steps no
  slideshow, and nothing plays behind the expanded view.
- A tab that is not showing does nothing: videos pause, timers stop, nothing is loaded.
  A tab opened in the background starts when you first look at it.
- Gallery view is remembered per page: once opened, that page opens as a gallery from
  then on, until you exit it there. No page opens as a gallery unless you switched it on.

## Features

- **Masonry grid** — wide pictures span two columns; new pages append
  without reshuffling what is on screen. Pick the column count (on auto, by the width of the window: 3 columns from 700px, 4 from 1050, 5 from 1350, 6 from 1650, 7 from 1950, 8 from 2250); landscape items take two columns where there are four or more.
- **Filters** — all, pictures, videos, animated, GIFs. Duplicates are skipped.
- **Playback** — with the sound on, only the tile under the pointer is heard; everything that plays by itself stops when you leave the tab and starts again when you come back; global mute, autoplay all, gallery autoplay with a pace (1 to 5 seconds, or a number you type), and
  autoscroll at four speeds. Out of the box: muted, autoplay all on, gallery autoplay on.
  Stepping a multi-image tile with its own arrows stops that tile's slideshow; it runs
  again once the tile leaves the screen or you move on to another item.
- **Sound** — the sound button in the video bar (beside fullscreen): click it for the volume slider (drag it down to 0 to
  mute; M mutes and unmutes; the expanded view is muted each time it opens), press it and move up or down to set the volume in one go, or use the
  mouse wheel over it. On a touch screen a tap opens the slider and a second tap on the
  button mutes. Every page starts muted; the volume level is remembered. The icon is a speaker: gold with waves (on), with an x (muted), grey (no audio).
- **Lightbox** — arrow keys or a sideways swipe to step through items, swipe up to go
  back to the grid. Above the post buttons is the media bar, the same bar in the same place
  for a picture and a video, with the navigation: double arrows go to
  the previous or next post, and a post with several pictures also has gold single
  arrows that walk through them and wrap round at either end, with the position
  ("2 / 5") between them. A zoomed picture or video cannot be dragged off the screen: its
  edges stop at the edges of the view.
  On a video a quick flick steps and a slower slide scrubs through it. Double click
  or double tap a picture or video to zoom in on that spot, drag to pan, and triple click
  or click beside it to zoom back out. Pinching with two fingers zooms the picture or
  video itself, not the page. The mouse wheel zooms the same way (up to 10×), in both sizing modes; a picture fitted to the width that is taller than the screen is moved by dragging it; zoomed media shows behind the bars at the bottom. Empty space, including beside the title, closes the view. Also loop, fit the screen or the width,
  fullscreen. On a video the media bar also has the gallery's own controls (play / pause,
  the seek bar with the two times, sound, fullscreen), the same in every browser; a
  click on the video or Space also plays and pauses.
- Looks for a newer version at most every 15 minutes. When there is one, the Gallery
  button gets a red dot and jiggles a few times; point at it and choose **Update to …**
  (there is an Update button in the gallery header too). Your userscript manager then
  shows its install page in a tab of its own; when you come back, the page reloads once
  so the new version is running. Nothing is installed until you ask.

### On any site (best effort)

- Finds the page's media grid by its repeating structure, and leaves out logos, icons,
  avatars and navigation images. Without a grid it takes the page's large pictures.
- Looks for the full-size file behind each thumbnail: a direct link to the media file,
  the largest `srcset` entry, lazy-loading attributes, WordPress-style size suffixes.
- Loads more as you scroll: it drives the site's own infinite scroll underneath, and
  follows "next page" links on the same site.
- Video sites that show a still which plays a short clip on hover: the tile plays that
  clip, and the expanded view fetches the item's own page and plays the full video from
  it. A plain still whose page holds a video becomes that video in the expanded view.
- Not handled yet: sites where the full-size picture only exists on a separate detail
  page, "Load more" buttons, and streamed videos (those show their poster and a link).
- Until used, it adds nothing to a page: no button, no timers.

### On Reddit

- **Media** — Reddit galleries, v.redd.it video with sound, converted GIFs, direct
  images, link previews, crossposts, and Redgifs (full file with audio). Tiles play
  lighter versions while on screen.
- **Feeds** — load any subreddit, multireddit, user or search from the header, sort it,
  save feeds, NSFW posts blurred until you light the NSFW chip. Link posts with a preview picture are included. Reposts are skipped.
- **Post actions** — vote, save, hide, follow, share, crosspost, report, and read the
  comments in a side panel without leaving the lightbox.
- Subreddits and multireddits are remembered as one page under every sort.

## Keyboard

| Key | Action |
| --- | --- |
| Alt+G | Open / close the gallery |
| ← / → | Previous / next item in the lightbox |
| C | Toggle comments (Reddit) |
| M | Mute / unmute |
| F | Fullscreen |
| Z | Fit the screen / fit the width |
| Esc | Close panel → comments → lightbox → gallery |

## Notes

Everything runs in your browser. On Reddit it uses Reddit's own `.json` endpoints with
your session, so private multireddits work. On other sites it only reads the page you
are on and same-site "next" pages. The UI lives in a shadow DOM so the site's styles
cannot interfere.

## Development

The script is built from `src/` into `dist/WebGalleryView.user.js`. Everything that
belongs to the build is in `src/` too (`package.json`, `tsconfig.json`, `build.mjs`,
`.oxlintrc.json`), so the commands below are run there: `cd src`. The tools are
installed globally, there is no `node_modules` folder:

```
npm install -g typescript esbuild sass oxlint
```

| Command | What it does |
| --- | --- |
| `npm run build` | Bundle `src/` into `dist/WebGalleryView.user.js` (esbuild; SCSS through sass). |
| `npm run watch` | The same, again on every change. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run lint` | `oxlint` over `src/`. |
| `npm run check` | Type check and lint. |
| `npm run all` | Check, then build. |

- `src/WebGalleryView.user.ts` is the entry and holds the userscript header. The version
  is the one in `package.json`; the build writes it into the header.
- One function per file, in a folder for its part of the script (`grid`, `tiles`,
  `video`, `lightbox`, `header`, ...). `src/main.ts` sets the gallery up, in order.
- Sites are plugins in `src/plugins/sites/<name>/`. `src/plugins/sites/sites.ts` lists
  them with a test for the host name; a page gets the first that matches, and the
  `generic` one otherwise.
- Styles are SCSS partials in `src/styles/`, the markup is `src/ui/app.html`.
