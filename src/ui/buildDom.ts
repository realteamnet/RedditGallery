import CSS from '../styles/main.scss';
import HTML from './app.html';
import { setHTML } from '../core/setHTML';
import { dom } from './dom';

export function buildDom() {
  dom.host = document.createElement('div');
  dom.host.id = 'wg-host';
  dom.root = dom.host.attachShadow({ mode: 'open' });
  setHTML(dom.root, HTML);
  // A plain <style> works in every userscript manager. A strict Content-Security-Policy
  // drops it; a constructed sheet is not subject to the policy, but is unreliable from a
  // manager's sandbox (Firefox), so it is only the second choice. The check is whether the
  // button really got its style.
  dom.styleEl = document.createElement('style');
  dom.styleEl.textContent = CSS;
  dom.root.prepend(dom.styleEl);
  document.documentElement.append(dom.host);
  if (getComputedStyle(dom.root.querySelector('.fab')).position !== 'fixed') {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      dom.root.adoptedStyleSheets = [sheet];
      dom.styleEl.remove();
    } catch { /* the <style> is all there is */ }
  }
}
