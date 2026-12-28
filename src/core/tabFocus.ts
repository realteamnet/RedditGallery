// Which item the lightbox was showing on each page, so a reload picks it up again.
export const tabFocus = (() => {
  const KEY = 'rg:gallery-focus';
  let mem = {};
  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return mem; } };
  const write = (o) => { mem = o; try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch { /* ignore */ } };
  return {
    get: (k) => read()[k] || null,
    set(k, v) {
      const o = read();
      delete o[k];                                   // re-insert so the oldest entry is dropped first
      o[k] = v;
      for (const old of Object.keys(o).slice(0, -50)) delete o[old];
      write(o);
    },
    del(k) { const o = read(); if (k in o) { delete o[k]; write(o); } },
  };
})();
