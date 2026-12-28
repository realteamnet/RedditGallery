// Userscript manager API (the @grant lines in the header).
declare const GM_info: {
  script?: { version?: string; name?: string };
  scriptMetaStr?: string;
};
declare function GM_getValue<T = any>(key: string, fallback?: T): T;
declare function GM_setValue(key: string, value: unknown): void;
declare function GM_registerMenuCommand(label: string, fn: () => void): void;
declare function GM_xmlhttpRequest(details: {
  method?: string;
  url: string;
  headers?: Record<string, string>;
  responseType?: string;
  timeout?: number;
  anonymous?: boolean;
  data?: string;
  onload?(res: any): void;
  onerror?(res: any): void;
  ontimeout?(res: any): void;
  onabort?(res: any): void;
}): { abort(): void };

// Imported as text by build.mjs.
declare module '*.scss' { const css: string; export default css; }
declare module '*.html' { const html: string; export default html; }

// Prefixed fullscreen (Safari) and Trusted Types, which lib.dom does not describe.
interface Document { webkitExitFullscreen?(): void; webkitFullscreenElement?: Element | null }
interface HTMLElement { webkitRequestFullscreen?(): void }
interface Window { trustedTypes?: { createPolicy(name: string, rules: { createHTML(s: string): string }): { createHTML(s: string): any } } }

// What the script hangs on its own elements.
interface HTMLElement {
  /** Tile: at least partly on screen (IntersectionObserver). */
  _vis?: boolean;
  /** Tile: it has a video. */
  _vid?: boolean;
  /** Tile: timer that starts the video once the tile has stayed on screen. */
  _due?: ReturnType<typeof setTimeout>;
  _hover?: boolean;
  _play?(): void;
  _stop?(): void;
  /** Tile: give the picture its src (lazy loading). */
  _load?(): void;
  /** Tile: its slideshow is held on the item the user stepped to. */
  _held?: boolean;
  /** Tile of a post with several items. */
  _gallery?: boolean;
  _show?(i: number): void;
  _step?(d: number): void;
  /** Tile: redraw its seek bar. */
  _track?(): void;
}
interface HTMLVideoElement {
  _item?: import('./media').Item;
  /** The tile-sized file is playing, not the full one. */
  _small?: boolean;
  /** v.redd.it: the companion audio element, and its pending play(). */
  _audio?: HTMLAudioElement;
  _audioP?: Promise<void> | null;
  /** The Redgifs upgrade has been started for this element. */
  _rg?: boolean;
  _blobUrl?: string;
  /** Autoplay with sound was refused, so it plays muted without changing the setting. */
  _refused?: boolean;
}
