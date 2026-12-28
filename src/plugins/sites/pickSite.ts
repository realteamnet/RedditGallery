import { sites } from './sites';
import type { SitePlugin } from './SitePlugin';

export function pickSite(): SitePlugin {
  return sites.find((s) => s.match(location.hostname)).plugin;
}
