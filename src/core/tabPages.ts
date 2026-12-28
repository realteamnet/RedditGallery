// Per tab: pages opened in a new tab from the gallery (see HANDOFF). Nothing else writes it.
export const tabPages = (() => {
  const KEY = 'rg:handoff-pages';
  let mem = new Set<any>();   // fallback when sessionStorage is unavailable
  const read = () => {
    try { const v = sessionStorage.getItem(KEY); return new Set(v ? JSON.parse(v) : []); } catch { return mem; }
  };
  const write = (set) => {
    mem = set;
    try { sessionStorage.setItem(KEY, JSON.stringify([...set].slice(-200))); } catch { /* ignore */ }
  };
  return {
    has: (k) => read().has(k),
    add(k) { const set = read(); set.add(k); write(set); },
    del(k) { const set = read(); if (set.delete(k)) write(set); },
  };
})();
