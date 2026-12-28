import { api } from './api';
import { copyText } from './copyText';
import { openTab } from './openTab';
import { postUrl } from './postUrl';
import { toast } from './toast';
import { voteVal } from './voteVal';
import { toggleComments } from '../comments/toggleComments';
import { openReport } from '../report/openReport';

export async function doAction(key, post) {
  switch (key) {
    case 'upvote':
    case 'downvote': {
      const want = key === 'upvote';
      const dir = post.likes === want ? 0 : want ? 1 : -1;
      const before = voteVal(post.likes);
      await api('/api/vote', { id: post.name, dir: String(dir), rank: '2' });
      post.likes = dir === 0 ? null : want;
      post.score = (post.score || 0) + voteVal(post.likes) - before;
      break;
    }
    case 'save':
      await api(post.saved ? '/api/unsave' : '/api/save', { id: post.name });
      post.saved = !post.saved;
      toast(post.saved ? 'Saved' : 'Removed from saved');
      break;
    case 'hide':
      await api(post.hidden ? '/api/unhide' : '/api/hide', { id: post.name });
      post.hidden = !post.hidden;
      toast(post.hidden ? 'Hidden on Reddit, still shown here' : 'Unhidden');
      break;
    case 'follow':
      await api('/api/follow_post', { fullname: post.name, follow: String(!post._followed) });
      post._followed = !post._followed;
      toast(post._followed ? 'Following this post' : 'Stopped following');
      break;
    case 'comment':
      toggleComments(post);
      break;
    case 'share':
      await copyText(postUrl(post));
      toast('Link copied');
      break;
    case 'repost':
      openTab(`${location.origin}/submit?crosspost_fullname=${encodeURIComponent(post.name)}`);
      break;
    case 'report':
      openReport(post);
      break;
  }
}
