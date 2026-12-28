// Settings (persisted with GM_getValue / GM_setValue)
export const store = {
  get(k, d) { try { const v = GM_getValue(k); return v === undefined ? d : v; } catch { return d; } },
  set(k, v) { try { GM_setValue(k, v); } catch { /* ignore */ } },
};
