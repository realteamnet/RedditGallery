import { noSound } from './noSound';
import { toggleMute } from './toggleMute';
import { toast } from '../../plugins/sites/reddit/actions/toast';

export function lbMute() {
  if (noSound()) toast('This video has no sound');
  else toggleMute();
}
