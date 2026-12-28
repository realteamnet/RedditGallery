import { cfg } from '../core/cfg';
import { SAVED } from '../core/constants';
import { store } from '../core/store';

// Export / import. A menu command carries no user activation, which a file chooser needs,
// so the two actions are real buttons in a small panel. Styles are set through the
// CSSOM and there is no HTML string, so a strict CSP does not get in the way.
export function settingsPanel() {
  if (document.getElementById('wg-settings')) return;
  const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string, text?: string): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); n.style.cssText = css; if (text) n.textContent = text; return n; };
  const host = mk('div', 'all:initial;position:fixed;inset:0;z-index:2147483647');
  host.id = 'wg-settings';
  const root = host.attachShadow({ mode: 'open' });
  const back = mk('div', 'position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:14px/1.45 system-ui,sans-serif');
  const box = mk('div', 'background:#1b1c1f;color:#f3f1ec;border:1px solid #33353b;border-radius:12px;padding:18px 20px;width:min(360px,calc(100vw - 32px));box-shadow:0 12px 40px rgba(0,0,0,.5)');
  const BTN = 'display:block;width:100%;margin-top:10px;padding:9px 12px;border-radius:8px;border:1px solid #3a3d44;background:#26282d;color:inherit;font:inherit;cursor:pointer';
  const note = mk('div', 'margin-top:12px;min-height:1.45em;color:#b9b6ae');
  const out = mk('button', BTN, 'Export settings to a file'), inp = mk('button', BTN, 'Import settings from a file…'), done = mk('button', BTN, 'Close');
  const close = () => host.remove();
  out.onclick = () => {
    const settings = {};
    for (const k of SAVED) { const v = store.get(k, undefined); if (v !== undefined) settings[k] = v; }
    const info = typeof GM_info !== 'undefined' ? GM_info : {};
    const file = { app: 'Web Gallery View', version: info.script?.version || '', exported: new Date().toISOString(), settings };
    const a = mk('a', 'display:none');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
    a.download = `web-gallery-view-settings-${file.exported.slice(0, 10)}.json`;
    root.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 10000);
    note.textContent = `Exported ${Object.keys(settings).length} settings.`;
  };
  inp.onclick = () => {
    const pick = mk('input', 'display:none');
    pick.type = 'file';
    pick.accept = '.json,application/json';
    pick.onchange = async () => {
      try {
        const file = JSON.parse(await pick.files[0].text());
        const s = file?.settings;
        if (file?.app !== 'Web Gallery View' || !s || typeof s !== 'object' || Array.isArray(s)) throw new Error('not a settings file');
        const keys = SAVED.filter((k) => k in s && s[k] !== null && typeof s[k] === typeof (k in cfg ? cfg[k] : s[k]));
        if (!keys.length) throw new Error('no settings in it');
        for (const k of keys) store.set(k, s[k]);
        note.textContent = `Imported ${keys.length} settings. Reloading…`;
        setTimeout(() => location.reload(), 900);
      } catch (e) {
        note.textContent = 'Could not import that file: ' + (e.message || e);
      }
    };
    root.append(pick);
    pick.click();
  };
  done.onclick = close;
  back.onclick = (e) => { if (e.target === back) close(); };
  box.append(mk('div', 'font-weight:600;font-size:16px', 'Web Gallery View settings'),
    mk('div', 'margin-top:4px;color:#b9b6ae', 'Options, saved feeds, enabled sites and remembered gallery pages. Importing replaces the settings found in the file.'),
    out, inp, done, note);
  back.append(box);
  root.append(back);
  document.documentElement.append(host);
}
