export function menu(label, fn) { try { GM_registerMenuCommand(label, fn); } catch { /* no menu here */ } }
