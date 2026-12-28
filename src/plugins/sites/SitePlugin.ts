// What the gallery asks of a site. One plugin per site, in a folder of its own under
// plugins/sites; plugins/sites/sites.ts decides which one a page gets.
export interface SitePlugin {
  /** Class put on .app; site-only controls are shown through it (.rd under .app.reddit). */
  cls: string;
  /** referrerpolicy for the gallery's own media requests. */
  referrer: string;
  /** Hide the page's body while the gallery is open, so the page stops rendering. */
  hidePage: boolean;
  /** Load the next batch of posts into the grid. */
  load(): Promise<void> | void;
  /** Where a post opens in a new tab. */
  postHref(post: any): string;
  /** A key press the base did not use; true when the plugin handled it. */
  key(e: KeyboardEvent, lbOpen: boolean): boolean;
  /** True when the Gallery button is switched off for this site. */
  fabHidden(): boolean;
  button(deep?: boolean, rebuilt?: boolean): void;
  start(): void;
  /** Fetch the full-size media for an item that only has a preview. */
  full?(item: any): void;
  /** The page's own sound setting, when it can be read. */
  sound?(): { muted: boolean; volume: number } | null;
  /** The label for the page in the header. */
  where?(): { text: string; title: string };
}
