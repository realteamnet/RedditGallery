import { doAction } from './doAction';
import { syncActions } from './syncActions';
import { toast } from './toast';

export async function runAction(a, post, btn) {
  if (btn.classList.contains('busy')) return;
  btn.classList.add('busy');
  try { await doAction(a.key, post); }
  catch (e) { toast(e.message || String(e)); }
  finally { btn.classList.remove('busy'); syncActions(post); }
}
