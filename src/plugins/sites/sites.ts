import { generic } from './generic/generic';
import { reddit } from './reddit/reddit';
import type { SitePlugin } from './SitePlugin';

// The site plugins, in the order they are tried. A page gets the first one whose test
// accepts its host name; nothing of the others runs. The last entry takes every host
// and is the best-effort plugin for sites without one of their own.
// To add a site: make a folder beside these two, export a SitePlugin from it, add a line.
export const sites: { name: string; match(host: string): boolean; plugin: SitePlugin }[] = [
  { name: 'reddit', match: (host) => /(^|\.)reddit\.com$/i.test(host), plugin: reddit },
  { name: 'generic', match: () => true, plugin: generic },
];
