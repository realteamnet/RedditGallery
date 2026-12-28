import { cfg } from '../core/cfg';
import { store } from '../core/store';
import { layoutCols } from '../grid/layoutCols';
import { renderFeeds } from './renderFeeds';
import { rebuild } from '../loading/rebuild';
import { reset } from '../loading/reset';
import { applySort } from '../plugins/sites/reddit/source/applySort';
import { sourceString } from '../plugins/sites/reddit/source/sourceString';
import { S } from '../state/S';
import { syncAutoplay } from '../tiles/syncAutoplay';
import { dom } from '../ui/dom';
import { $ } from '../ui/select';
import { clamp } from '../util/clamp';
import { leaveTo } from '../util/leaveTo';
import { trail } from '../util/trail';

export function initOptions() {
  $<HTMLButtonElement>('#navBack').onclick = () => trail.step(-1);
  $<HTMLButtonElement>('#navFwd').onclick = () => trail.step(1);
  $<HTMLSelectElement>('#feeds').onchange = (e) => { if ((e.target as HTMLSelectElement).value) leaveTo(location.origin + '/' + String(cfg.feeds[(e.target as HTMLSelectElement).value]).replace(/^\/+/, '')); };
  $<HTMLButtonElement>('#saveFeed').onclick = () => {
    const dflt = S.path.split('/').filter(Boolean).pop() || 'front page';
    const name = (prompt('Name for this feed:', dflt) || '').trim();
    if (!name) return;
    cfg.feeds[name] = sourceString();
    store.set('feeds', cfg.feeds);
    renderFeeds(name);
  };
  $<HTMLButtonElement>('#delFeed').onclick = () => {
    const name = $<HTMLSelectElement>('#feeds').value;
    if (!name || !confirm(`Delete saved feed "${name}"?`)) return;
    delete cfg.feeds[name];
    store.set('feeds', cfg.feeds);
    renderFeeds();
  };
  if (!['all', 'videos', 'animated', 'gifs', 'pictures'].includes(cfg.filter)) cfg.filter = 'all';
  $<HTMLSelectElement>('#filter').value = cfg.filter;
  $<HTMLSelectElement>('#filter').onchange = (e) => {
    cfg.filter = (e.target as HTMLSelectElement).value;
    store.set('filter', cfg.filter);
    rebuild();
  };
  $<HTMLSelectElement>('#sort').onchange = () => applySort($<HTMLSelectElement>('#sort').value, $<HTMLSelectElement>('#time').value);
  $<HTMLSelectElement>('#time').onchange = () => applySort($<HTMLSelectElement>('#sort').value, $<HTMLSelectElement>('#time').value);
  const auto = new Option('\u221E', '0');             // the infinity sign stands for auto
  auto.title = 'Automatic: as many columns as suit the window';
  auto.setAttribute('aria-label', 'Automatic');
  dom.colsSel.append(auto);
  for (let n = 1; n <= 15; n++) dom.colsSel.append(new Option(String(n), String(n)));
  dom.colsSel.value = String(clamp(cfg.columns | 0, 0, 15));
  dom.colsSel.onchange = () => {
    cfg.columns = +dom.colsSel.value;
    store.set('columns', cfg.columns);
    layoutCols();
  };
  $<HTMLInputElement>('#wide').checked = cfg.wide;
  $<HTMLInputElement>('#wide').onchange = (e) => {
    cfg.wide = (e.target as HTMLInputElement).checked;
    store.set('wide', cfg.wide);
    layoutCols();
  };
  // The chip reads NSFW and is lit while NSFW posts are shown as they are (not blurred).
  $<HTMLInputElement>('#nsfw').checked = !cfg.blurNsfw;
  dom.app.classList.toggle('blur', cfg.blurNsfw);
  $<HTMLInputElement>('#nsfw').onchange = (e) => {
    cfg.blurNsfw = !(e.target as HTMLInputElement).checked;
    store.set('blurNsfw', cfg.blurNsfw);
    dom.app.classList.toggle('blur', cfg.blurNsfw);
    syncAutoplay();
  };
  $<HTMLInputElement>('#prev').checked = cfg.previews;
  $<HTMLInputElement>('#prev').onchange = (e) => {
    cfg.previews = (e.target as HTMLInputElement).checked;
    store.set('previews', cfg.previews);
    reset();
  };
}
