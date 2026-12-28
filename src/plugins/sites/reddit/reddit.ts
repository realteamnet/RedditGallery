import { HANDOFF } from '../../../core/constants';
import { syncFab } from '../../../gallery/syncFab';
import { toggleComments } from './comments/toggleComments';
import { redditLoad } from './media/redditLoad';
import { redditSound } from './redditSound';
import { redditWhere } from './redditWhere';
import { S } from '../../../state/S';
import { st } from '../../../state/st';
import type { SitePlugin } from '../../../plugins/sites/SitePlugin';

export const reddit: SitePlugin = {
  cls: 'reddit',
  referrer: 'no-referrer',
  hidePage: true,              // Reddit's own feed and players stop rendering under the gallery
  load: redditLoad,
  postHref: (post) => location.origin + post.permalink + HANDOFF,
  key(e, lbOpen) {
    if (!lbOpen || e.ctrlKey || e.metaKey || e.altKey || !/^c$/i.test(e.key)) return false;
    toggleComments(S.slides[st.lbIdx].post);
    return true;
  },
  fabHidden: () => false,
  sound: redditSound,
  where: redditWhere,
  button: syncFab,
  start: syncFab,
};
